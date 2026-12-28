// Notifies the owner on Telegram when a subscription request lands.
//
// The database trigger on public.subscription_requests calls this function, so a
// request can never arrive without a notification even if the visitor's browser
// is already closed.
//
// Two secrets are read from the function environment:
//   TELEGRAM_BOT_TOKEN  the bot the owner creates
//   TELEGRAM_CHAT_ID    the owner's own Telegram user id
// If either is missing the function logs and returns ok:false without throwing:
// the request itself must never fail because a notification could not be sent.

const BOT_TOKEN = (Deno.env.get("TELEGRAM_BOT_TOKEN") || "").trim();
const CHAT_ID = (Deno.env.get("TELEGRAM_CHAT_ID") || "").trim();

const PLAN_LABEL: Record<string, string> = {
  monthly: "شهري (٣٠ يوم)",
  q3: "٣ شهور (٩٠ يوم)",
  h6: "٦ شهور (١٨٠ يوم)",
  m10: "١٠ شهور (٣٠٠ يوم)",
  annual: "سنوي (خطة قديمة)",
  free_month: "شهر مجاني",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

function escapeHtml(value: unknown) {
  return String(value ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c] as string));
}

function buildMessage(row: Record<string, unknown>) {
  const plan = String(row.plan || "");
  const amount = row.amount_egp == null ? "" : `${row.amount_egp} ج.م`;
  const who = String(row.account_name || row.account_email || "حساب");
  const email = String(row.account_email || "").trim();
  const lines = [
    "🔔 <b>طلب اشتراك جديد</b>",
    "",
    `👤 <b>${escapeHtml(who)}</b>${email ? `\n✉️ ${escapeHtml(email)}` : ""}`,
    `📦 الخطة: ${escapeHtml(PLAN_LABEL[plan] || plan || "—")}`,
    `💵 المبلغ: ${escapeHtml(amount || "—")}`,
    `📱 الرقم اللي حوّل منه: ${escapeHtml(row.sender_number || "—")}`,
    `🧾 رقم العملية: <code>${escapeHtml(row.reference || "—")}</code>`,
    "",
    "روح على لوحة الأدمن ووافق عليه من قسم طلبات الاشتراك.",
  ];
  return lines.join("\n");
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);

  let row: Record<string, unknown> = {};
  try {
    const body = await req.json();
    row = (body && (body.record || body)) as Record<string, unknown>;
  } catch (error) {
    console.error("jc-notify: unreadable payload", String(error));
    return json({ ok: false, error: "bad_payload" });
  }

  if (!BOT_TOKEN || !CHAT_ID) {
    // Quiet failure: the request is already saved, the owner just misses the ping.
    console.error("jc-notify: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set; skipping notification", {
      hasToken: Boolean(BOT_TOKEN),
      hasChat: Boolean(CHAT_ID),
      requestId: row.id ?? null,
    });
    return json({ ok: false, skipped: true, error: "not_configured" });
  }

  const text = buildMessage(row);
  try {
    const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
    });
    const payload = await response.json().catch(() => null);
    if (!response.ok || !payload || payload.ok !== true) {
      console.error("jc-notify: telegram refused the message", {
        status: response.status,
        description: payload?.description ?? null,
        requestId: row.id ?? null,
      });
      return json({ ok: false, error: "telegram_failed", status: response.status });
    }
    return json({ ok: true, messageId: payload.result?.message_id ?? null });
  } catch (error) {
    console.error("jc-notify: telegram request failed", { message: String(error), requestId: row.id ?? null });
    return json({ ok: false, error: "network_error" });
  }
});
