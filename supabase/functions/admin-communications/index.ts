import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char] || char);

const isUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

const BREVO_ENDPOINT = "https://api.brevo.com/v3/smtp/email";
const SENDER_NAME = "Just Cinema";
const SENDER_EMAIL_FALLBACK = "owner.of.jc@gmail.com";

function brevoSender(): { apiKey: string; senderEmail: string } {
  const apiKey = Deno.env.get("BREVO_API_KEY");
  const senderEmail = Deno.env.get("BREVO_SENDER_EMAIL") || SENDER_EMAIL_FALLBACK;
  if (!apiKey) throw new Error("مفتاح Brevo غير مضبوط في إعدادات Supabase.");
  if (!senderEmail || /[\r\n]/.test(senderEmail)) throw new Error("عنوان المرسل غير مضبوط في إعدادات Supabase.");
  return { apiKey, senderEmail };
}

async function sendBrevoMessage(to: string, subject: string, message: string) {
  if (/[\r\n]/.test(to) || /[\r\n]/.test(subject)) throw new Error("Invalid email header.");
  const { apiKey, senderEmail } = brevoSender();
  const html = '<div dir="rtl" style="font-family:system-ui,Segoe UI,Tahoma,sans-serif;font-size:15px;line-height:1.8;color:#111">'
    + escapeHtml(message).replace(/\n/g, "<br>")
    + "</div>";
  const response = await fetch(BREVO_ENDPOINT, {
    method: "POST",
    headers: { "api-key": apiKey, "Content-Type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { name: SENDER_NAME, email: senderEmail },
      to: [{ email: to }],
      subject,
      textContent: message,
      htmlContent: html,
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = `${result.code || response.status} ${result.message || ""}`.trim().slice(0, 200);
    console.error("Brevo send failed", { status: response.status, code: result.code || "unknown" });
    throw new Error(`رفض Brevo إرسال الرسالة: ${detail}`);
  }
  return result;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceKey) {
    return json({ error: "Server configuration is incomplete." }, 500);
  }

  const authorization = req.headers.get("Authorization") || "";
  const token = authorization.replace(/^Bearer\s+/i, "");
  if (!token || token === authorization) return json({ error: "Sign-in required." }, 401);

  const authClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !authData.user) return json({ error: "Invalid session." }, 401);

  // Check the caller's role with their own JWT. This uses the existing self-read RLS
  // policy and avoids making owner authorization depend on service-role key configuration.
  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: role, error: roleError } = await userClient
    .from("admin_roles")
    .select("role")
    .eq("user_id", authData.user.id)
    .maybeSingle();

  if (roleError) {
    console.error("owner role lookup failed", roleError);
    return json({ error: "Could not verify owner permissions." }, 500);
  }
  if (role?.role !== "owner") return json({ error: "Owner access required." }, 403);

  const adminClient = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  async function writeAudit(action: string, targetUserId: string | null = null, details: Record<string, unknown> = {}) {
    const { error } = await adminClient.from("jc_admin_audit_log").insert({
      actor_user_id: authData.user.id,
      action,
      target_user_id: targetUserId,
      details,
    });
    if (error) console.error("admin audit write failed", error);
  }

  let body: {
    action?: string;
    subject?: string;
    message?: string;
    userId?: string;
    offset?: number;
    name?: string;
    email?: string;
    displayName?: string;
    emoji?: string;
    plan?: string;
    idempotencyKey?: string;
    requestId?: string;
    redemptionId?: string;
    paymentReference?: string;
    confirmedPaid?: boolean;
    entryId?: string;
    reason?: string;
  };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid request body." }, 400);
  }

  let usersTruncated = false;
  const users: Array<{
    id: string;
    email?: string;
    email_confirmed_at?: string | null;
    created_at: string;
    last_sign_in_at?: string | null;
    banned_until?: string | null;
    user_metadata?: Record<string, unknown>;
    app_metadata?: { provider?: string; providers?: string[] };
  }> = [];

  async function loadUsers() {
    for (let page = 1; page <= 10; page++) {
      const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) return false;
      const batch = data.users || [];
      users.push(...batch);
      if (batch.length < 1000) return true;
      if (page === 10) usersTruncated = true;
    }
    return true;
  }

  if (body.action === "list-users") {
    if (!(await loadUsers())) return json({ error: "Could not load user accounts." }, 500);
    const groups = new Map<string, typeof users>();
    for (const user of users) {
      const email = String(user.email || "").trim();
      const key = email ? email.toLowerCase() : `missing:${user.id}`;
      const group = groups.get(key) || [];
      group.push(user);
      groups.set(key, group);
    }
    const publicUsers = Array.from(groups.values()).map((group) => {
      const candidates = [...group].sort((a, b) => {
        const aUsable = Boolean(a.email_confirmed_at) && !(a.banned_until && new Date(a.banned_until).getTime() > Date.now());
        const bUsable = Boolean(b.email_confirmed_at) && !(b.banned_until && new Date(b.banned_until).getTime() > Date.now());
        if (aUsable !== bUsable) return Number(bUsable) - Number(aUsable);
        return new Date(b.last_sign_in_at || 0).getTime() - new Date(a.last_sign_in_at || 0).getTime();
      });
      const primary = candidates[0];
      const providerNames = new Set<string>();
      for (const user of group) {
        const userProviders = Array.isArray(user.app_metadata?.providers)
          ? user.app_metadata.providers
          : [user.app_metadata?.provider].filter(Boolean);
        for (const provider of userProviders) {
          if (provider === "google") providerNames.add("Google");
          else if (provider === "email") providerNames.add("بريد إلكتروني");
        }
      }
      const providers = [...providerNames];
      if (!providers.length) providers.push("حساب");
      const confirmed = group.some((user) => Boolean(user.email_confirmed_at));
      const active = group.some((user) => Boolean(user.email_confirmed_at) && !(user.banned_until && new Date(user.banned_until).getTime() > Date.now()));
      const banned = group.every((user) => user.banned_until && new Date(user.banned_until).getTime() > Date.now());
      return {
        id: primary.id,
        accountIds: group.map((user) => user.id),
        email: primary.email || "",
        confirmed,
        createdAt: group.map((user) => user.created_at).sort()[0],
        lastSignInAt: group.map((user) => user.last_sign_in_at).filter(Boolean).sort().at(-1) || null,
        bannedUntil: primary.banned_until || null,
        status: active ? "active" : banned ? "banned" : "pending",
        emailUpdates: group.some((user) => user.email_confirmed_at && user.user_metadata?.email_updates === true),
        provider: providers.join(" + "),
        providers,
        displayName: (() => {
          for (const user of candidates) {
            const meta = user.user_metadata || {};
            for (const key of ["full_name", "name"]) {
              const value = meta[key];
              if (typeof value === "string" && value.trim()) return value.trim();
            }
          }
          return null;
        })(),
        duplicateCount: group.length,
      };
    });
    // Balances come from the ledger itself through one SQL aggregate, so the
    // members table always agrees with the points card.
    const balanceIds = publicUsers.flatMap((user) => user.accountIds);
    const balances = new Map<string, number>();
    if (balanceIds.length) {
      const { data: rows, error: balanceError } = await adminClient.rpc("jc_members_balances", { p_ids: balanceIds });
      if (balanceError) console.error("members balance lookup failed", { code: balanceError.code || "unknown", message: balanceError.message });
      for (const row of (rows || []) as Array<{ user_id: string; balance: number }>) {
        balances.set(String(row.user_id), Number(row.balance || 0));
      }
    }
    for (const user of publicUsers) {
      user.pointsBalance = user.accountIds.reduce((sum, id) => sum + (balances.get(String(id)) || 0), 0);
    }
    await writeAudit("users.list", null, { returned: publicUsers.length, groupedAccounts: users.length - publicUsers.length, truncated: usersTruncated });
    return json({
      users: publicUsers,
      optedInCount: publicUsers.filter((user) => user.emailUpdates && user.confirmed && user.email).length,
      rawAccountCount: users.length,
      truncated: usersTruncated,
    });
  }

  if (body.action === "ban-member" || body.action === "unban-member") {
    const ids = Array.isArray(body.userIds)
      ? body.userIds.map((value: unknown) => String(value || "").trim()).filter(isUuid)
      : [String(body.userId || "").trim()].filter(isUuid);
    if (!ids.length) return json({ error: "user_required" }, 400);
    const banning = body.action === "ban-member";
    // A ban that never lifts, expressed in GoTrue's own terms.
    const banDuration = banning ? "876000h" : "none";
    for (const id of ids) {
      const { error: banError } = await adminClient.auth.admin.updateUserById(id, { ban_duration: banDuration });
      if (banError) {
        console.error("ban update failed", { code: banError.code || "unknown", banning });
        return json({ error: banning ? "تعذر حظر الحساب." : "تعذر فك الحظر." }, 503);
      }
      // Drop the refresh tokens too, so a signed-in tab cannot mint a new token.
      const { error: sessionError } = await adminClient.from("sessions").delete().eq("user_id", id);
      if (sessionError) console.error("session purge failed", { code: sessionError.code || "unknown" });
    }
    await writeAudit(banning ? "member.ban" : "member.unban", ids[0], { accounts: ids.length });
    return json({ ok: true, banned: banning, accounts: ids.length });
  }

  if (body.action === "list-email-log") {
    const { data, error } = await adminClient
      .from("jc_admin_audit_log")
      .select("id,created_at,target_user_id,action,details")
      .in("action", ["email.individual", "email.announcement_batch"])
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) return json({ error: "تعذر تحميل سجل الرسائل من سجل الإدارة." }, 503);
    const logs = (data || []).map((item) => ({
      id: item.id,
      created_at: item.created_at,
      recipient_id: item.target_user_id,
      kind: item.action === "email.announcement_batch" ? "announcement" : "individual",
      subject: item.details?.subject || "رسالة من لوحة الإدارة",
      status: item.details?.status || "sent",
    }));
    return json({ logs });
  }

  if (body.action === "list-audit") {
    const { data, error } = await adminClient
      .from("jc_admin_audit_log")
      .select("id,actor_user_id,action,target_user_id,details,created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) return json({ error: "Audit log is not ready. Apply the platform upgrade migration first." }, 503);
    await writeAudit("audit_log.list", null, { returned: (data || []).length });
    return json({ logs: data || [] });
  }

  // VIP grants. Same owner check as every other action above: the role lookup
  // already ran and refused anyone who is not the owner, so these only have to
  // write. vip_names stays read-only for everyone else: the browser never gets
  // a write key.
  // A VIP row keeps three things apart: `name` is the account's own name and is
  // only used to find that person's profile, `display_name` is the name the owner
  // typed for them, and `emoji` is the mark that goes in front of it. The ticker
  // and the badge show the custom pair, never the Google name.
  const vipList = async () => {
    const { data, error } = await adminClient
      .from("vip_names")
      .select("id,name,email,display_name,emoji,expires_at")
      .eq("active", true)
      .order("id", { ascending: true });
    if (error) return { error };
    const now = Date.now();
    const vips = (data || [])
      .filter((row) => !row.expires_at || new Date(row.expires_at).getTime() > now)
      .map((row) => ({
        name: String(row.name || "").trim(),
        email: String(row.email || "").trim(),
        displayName: String(row.display_name || "").trim(),
        emoji: String(row.emoji || "").trim(),
        expiresAt: row.expires_at || null,
      }));
    return { vips, names: vips.map((v) => v.name).filter(Boolean) };
  };

  if (body.action === "list-vips") {
    const listed = await vipList();
    if (listed.error) return json({ error: "تعذر تحميل قائمة الـ VIP." }, 503);
    return json({ names: listed.names, vips: listed.vips });
  }

  if (body.action === "grant-vip") {
    const userId = String(body.userId || "").trim();
    const email = String(body.email || "").trim().toLowerCase().slice(0, 200);
    const displayName = String(body.displayName || "").trim().slice(0, 60);
    const emoji = Array.from(String(body.emoji || "").trim()).slice(0, 4).join("");
    const plan = String(body.plan || "").trim().toLowerCase();
    const idempotencyKey = String(body.idempotencyKey || "").trim();
    const days = body.days == null || body.days === "" ? null : Number(body.days);
    if (days !== null && (!Number.isInteger(days) || days < 1 || days > 3650)) return json({ error: "invalid_days" }, 400);
    if (!isUuid(userId)) return json({ error: "user_required" }, 400);
    // The ladder the site sells. Price and points come from the database function,
    // never from the browser, so this only decides whether the plan exists.
    const PLAN_CODES = ["monthly", "q3", "h6", "m10"];
    if (!PLAN_CODES.includes(plan)) return json({ error: "plan_required" }, 400);
    if (!isUuid(idempotencyKey)) return json({ error: "idempotency_key_required" }, 400);
    if (!displayName) return json({ error: "display_name_required" }, 400);

    const { data: targetData, error: targetError } = await adminClient.auth.admin.getUserById(userId);
    const target = targetData?.user;
    if (targetError || !target?.email) return json({ error: "account_not_found" }, 404);
    const targetEmail = String(target.email).trim().toLowerCase();
    if (email && email !== targetEmail) return json({ error: "account_mismatch" }, 409);

    // One Postgres transaction upserts vip_names and appends the subscription
    // points award. Retries with the same idempotency key cannot award twice.
    const grant = await adminClient.rpc("jc_grant_subscription", {
      p_user_id: userId,
      p_plan: plan,
      p_source: "admin",
      p_source_reference: idempotencyKey,
      p_actor_user_id: authData.user.id,
      p_display_name: displayName,
      p_emoji: emoji || null,
      p_days: days,
    });
    if (grant.error) {
      console.error("atomic VIP/points grant failed", { code: grant.error.code || "unknown" });
      return json({ error: "تعذر إضافة الـ VIP والنقط." }, 503);
    }
    const grantResult = grant.data as Record<string, unknown> | null;
    if (!grantResult || grantResult.ok !== true) {
      return json({ error: String(grantResult?.error || "vip_grant_failed") }, 400);
    }

    await writeAudit("vip.grant", userId, {
      plan,
      subscriptionId: grantResult.subscription_id,
      pointsAwarded: grantResult.points_awarded,
      idempotent: grantResult.idempotent,
    });
    const after = await vipList();
    if (after.error) {
      return json({
        ok: true,
        names: [],
        vips: [],
        subscriptionId: grantResult.subscription_id,
        pointsAwarded: grantResult.points_awarded,
        balance: grantResult.balance,
        expiresAt: grantResult.ends_at,
        idempotent: grantResult.idempotent,
      });
    }
    return json({
      ok: true,
      names: after.names,
      vips: after.vips,
      subscriptionId: grantResult.subscription_id,
      pointsAwarded: grantResult.points_awarded,
      balance: grantResult.balance,
      expiresAt: grantResult.ends_at,
      idempotent: grantResult.idempotent,
    });
  }

  if (body.action === "add-points") {
    const userId = String(body.userId || "").trim();
    const points = Number(body.points);
    const reason = String(body.reason || "").trim().slice(0, 300);
    const idempotencyKey = String(body.idempotencyKey || "").trim();
    if (!isUuid(userId)) return json({ error: "user_required" }, 400);
    if (!Number.isInteger(points) || points === 0 || Math.abs(points) > 10000) return json({ error: "invalid_points" }, 400);
    if (reason.length < 3) return json({ error: "reason_required" }, 400);
    if (!isUuid(idempotencyKey)) return json({ error: "idempotency_key_required" }, 400);

    const { data: targetData, error: targetError } = await adminClient.auth.admin.getUserById(userId);
    if (targetError || !targetData?.user?.email) return json({ error: "account_not_found" }, 404);

    const granted = await adminClient.rpc("jc_add_points_adjustment", {
      p_user_id: userId,
      p_points: points,
      p_reason: reason,
      p_idempotency_key: idempotencyKey,
      p_actor_user_id: authData.user.id,
    });
    if (granted.error) {
      console.error("points adjustment failed", { code: granted.error.code || "unknown" });
      return json({ error: "تعذر إضافة النقط." }, 503);
    }
    const result = granted.data as Record<string, unknown> | null;
    if (!result || result.ok !== true) return json({ error: String(result?.error || "points_adjustment_failed") }, 400);
    await writeAudit("points.adjustment", userId, { points, reason, entryId: result.entry_id, idempotent: result.idempotent });
    return json(result);
  }

  if (body.action === "grant-free-subscription") {
    const userId = String(body.userId || "").trim();
    const days = body.days == null || body.days === "" ? null : Number(body.days);
    const months = body.months == null || body.months === "" ? null : Number(body.months);
    const idempotencyKey = String(body.idempotencyKey || "").trim();
    const displayName = String(body.displayName || "").trim().slice(0, 60);
    const emoji = Array.from(String(body.emoji || "").trim()).slice(0, 4).join("");
    if (!isUuid(userId)) return json({ error: "user_required" }, 400);
    if (days === null && months === null) return json({ error: "invalid_duration" }, 400);
    if (days !== null && (!Number.isInteger(days) || days < 1 || days > 3650)) return json({ error: "invalid_days" }, 400);
    if (months !== null && (!Number.isInteger(months) || months < 1 || months > 120)) return json({ error: "invalid_months" }, 400);
    if (!isUuid(idempotencyKey)) return json({ error: "idempotency_key_required" }, 400);

    const granted = await adminClient.rpc("jc_grant_free_subscription", {
      p_user_id: userId,
      p_months: months,
      p_days: days,
      p_idempotency_key: idempotencyKey,
      p_actor_user_id: authData.user.id,
      p_display_name: displayName || null,
      p_emoji: emoji || null,
    });
    if (granted.error) {
      console.error("free subscription grant failed", { code: granted.error.code || "unknown" });
      return json({ error: "تعذر منح الاشتراك المجاني." }, 503);
    }
    const result = granted.data as Record<string, unknown> | null;
    if (!result || result.ok !== true) return json({ error: String(result?.error || "free_grant_failed") }, 400);
    await writeAudit("subscription.free_grant", userId, { days, months, subscriptionId: result.subscription_id, idempotent: result.idempotent });
    return json(result);
  }

  if (body.action === "revoke-vip") {
    const name = String(body.name || "").trim().slice(0, 120);
    const email = String(body.email || "").trim().toLowerCase().slice(0, 200);
    if (!email) return json({ error: "account_required" }, 400);

    const { data: existing, error: lookupError } = await adminClient
      .from("vip_names")
      .select("id")
      .eq("email", email)
      .limit(1)
      .maybeSingle();
    if (lookupError) return json({ error: "تعذر تحديث الـ VIP." }, 503);
    if (!existing) return json({ error: "not_found" }, 404);

    const { error: updateError } = await adminClient
      .from("vip_names")
      .update({ active: false, display_name: null, emoji: null })
      .eq("id", existing.id);
    if (updateError) return json({ error: "تعذر تحديث الـ VIP." }, 503);

    await writeAudit("vip.revoke", null, { name, email });
    const after = await vipList();
    if (after.error) return json({ ok: true, names: [], vips: [] });
    return json({ ok: true, names: after.names, vips: after.vips });
  }

  if (body.action === "list-cash-payouts") {
    const { data: rows, error } = await adminClient.rpc("jc_list_pending_cash_redemptions");
    if (error) return json({ error: "تعذر تحميل مستحقات استرداد النقط." }, 503);
    const payouts = (rows || []).map((row) => ({
      id: row.redemption_id,
      userId: row.user_id,
      email: row.user_email || null,
      pointsCost: row.points_cost,
      amountEgp: row.amount_egp,
      requestedAt: row.requested_at,
      status: row.status,
    }));
    await writeAudit("points.cash_payouts.list", null, { returned: payouts.length });
    return json({ payouts });
  }

  if (body.action === "settle-cash-payout") {
    const redemptionId = String(body.redemptionId || "").trim();
    if (!isUuid(redemptionId)) return json({ error: "redemption_id_required" }, 400);
    if (body.confirmedPaid !== true) return json({ error: "confirm_after_manual_payment" }, 400);
    const paymentReference = String(body.paymentReference || "").trim().slice(0, 200) || null;
    const settled = await adminClient.rpc("jc_settle_cash_redemption", {
      p_redemption_id: redemptionId,
      p_actor_user_id: authData.user.id,
      p_payment_reference: paymentReference,
    });
    if (settled.error) {
      console.error("cash redemption settlement failed", { code: settled.error.code || "unknown" });
      return json({ error: "تعذر تسجيل تسوية الاسترداد." }, 503);
    }
    const result = settled.data as Record<string, unknown> | null;
    if (!result || result.ok !== true) return json({ error: String(result?.error || "settlement_failed") }, 400);
    await writeAudit("points.cash_payout.settled", typeof result.user_id === "string" ? result.user_id : null, {
      redemptionId,
      amountEgp: result.cash_amount_egp,
      paymentReference,
    });
    return json(result);
  }

  if (body.action === "reverse-points-entry") {
    const entryId = String(body.entryId || "").trim();
    const reason = String(body.reason || "").trim().slice(0, 300);
    if (!isUuid(entryId) || !reason) return json({ error: "entry_and_reason_required" }, 400);
    const reversed = await adminClient.rpc("jc_reverse_points_entry", {
      p_entry_id: entryId,
      p_actor_user_id: authData.user.id,
      p_reason: reason,
    });
    if (reversed.error) {
      console.error("points entry reversal failed", { code: reversed.error.code || "unknown" });
      return json({ error: "تعذر عكس حركة النقط." }, 503);
    }
    const result = reversed.data as Record<string, unknown> | null;
    if (!result || result.ok !== true) return json({ error: String(result?.error || "reversal_failed") }, 400);
    await writeAudit("points.entry.reversed", typeof result.user_id === "string" ? result.user_id : null, {
      entryId,
      pointsDelta: result.points_delta,
      reason,
    });
    return json(result);
  }

  if (body.action === "list-subscription-requests") {
    const { data: rows, error } = await adminClient.rpc("jc_list_pending_subscription_requests");
    if (error) return json({ error: "تعذر تحميل طلبات اشتراك فودافون كاش." }, 503);
    const requests = (rows || []).map((row) => ({
      id: row.request_id,
      userId: row.user_id,
      email: row.user_email || null,
      displayName: row.account_display_name || null,
      plan: row.plan,
      amountEgp: row.amount_egp,
      senderNumber: row.sender_number,
      reference: row.reference,
      requestedAt: row.requested_at,
      status: row.status,
    }));
    await writeAudit("subscription.requests.list", null, { returned: requests.length });
    return json({ requests });
  }

  if (body.action === "approve-subscription-request") {
    const requestId = String(body.requestId || "").trim();
    if (!isUuid(requestId)) return json({ error: "request_id_required" }, 400);
    const approved = await adminClient.rpc("jc_approve_subscription_request", {
      p_request_id: requestId,
      p_actor_user_id: authData.user.id,
    });
    if (approved.error) {
      console.error("subscription request approval failed", { code: approved.error.code || "unknown" });
      return json({ error: "تعذر اعتماد طلب الاشتراك." }, 503);
    }
    const result = approved.data as Record<string, unknown> | null;
    if (!result || result.ok !== true) return json({ error: String(result?.error || "request_approval_failed") }, 400);
    await writeAudit("subscription.request.approved", typeof result.user_id === "string" ? result.user_id : null, {
      requestId,
      subscriptionId: result.subscription_id,
      plan: result.plan,
      pointsAwarded: result.points_awarded,
      idempotent: result.idempotent,
    });
    return json(result);
  }

  if (body.action === "reject-subscription-request") {
    const requestId = String(body.requestId || "").trim();
    if (!isUuid(requestId)) return json({ error: "request_id_required" }, 400);
    const rejected = await adminClient.rpc("jc_reject_subscription_request", {
      p_request_id: requestId,
      p_actor_user_id: authData.user.id,
    });
    if (rejected.error) {
      console.error("subscription request rejection failed", { code: rejected.error.code || "unknown" });
      return json({ error: "تعذر رفض طلب الاشتراك." }, 503);
    }
    const result = rejected.data as Record<string, unknown> | null;
    if (!result || result.ok !== true) return json({ error: String(result?.error || "request_rejection_failed") }, 400);
    await writeAudit("subscription.request.rejected", null, { requestId, idempotent: result.idempotent });
    return json(result);
  }

  const subject = String(body.subject || "").trim().slice(0, 120);
  const message = String(body.message || "").trim().slice(0, 1500);
  if (body.action === "send-individual") {
    if (!body.userId || !subject || !message) return json({ error: "User, subject and message are required." }, 400);
    if (!Deno.env.get("BREVO_API_KEY")) {
      return json({ error: "إرسال البريد غير مُعد بعد. أضف مفتاح Brevo في إعدادات Supabase أولًا." }, 503);
    }
    const { data: target, error: targetError } = await adminClient.auth.admin.getUserById(body.userId);
    if (targetError || !target.user?.email || !target.user.email_confirmed_at) return json({ error: "Confirmed recipient not found." }, 404);
    try {
      await sendBrevoMessage(target.user.email, subject, message);
      await writeAudit("email.individual", body.userId, { status: "sent", subject });
      return json({ sent: true, provider: "brevo" });
    } catch (error) {
      console.error("individual Brevo delivery failed", error);
      await writeAudit("email.individual", body.userId, { status: "failed", subject, error: error instanceof Error ? error.message.slice(0, 300) : "unknown" });
      return json({ error: error instanceof Error ? error.message : "تعذر إرسال الرسالة عبر Brevo." }, 502);
    }
  }

  if (body.action === "send-announcement") {
    if (!(await loadUsers())) return json({ error: "Could not load user accounts." }, 500);
    if (usersTruncated) return json({ error: "Recipient list exceeds the safe 10,000-account limit. No announcement was sent." }, 503);
    if (!subject || !message) return json({ error: "Subject and message are required." }, 400);
    if (!Deno.env.get("BREVO_API_KEY")) {
      return json({ error: "إرسال البريد غير مُعد بعد. أضف مفتاح Brevo في إعدادات Supabase أولًا." }, 503);
    }

    const recipientsByEmail = new Map<string, (typeof users)[number]>();
    for (const user of users) {
      if (!user.email || !user.email_confirmed_at || user.user_metadata?.email_updates !== true) continue;
      const key = user.email.trim().toLowerCase();
      const existing = recipientsByEmail.get(key);
      if (!existing || new Date(user.last_sign_in_at || 0).getTime() > new Date(existing.last_sign_in_at || 0).getTime()) {
        recipientsByEmail.set(key, user);
      }
    }
    const allRecipients = Array.from(recipientsByEmail.values());
    const offset = Math.max(0, Math.min(allRecipients.length, Math.floor(Number(body.offset) || 0)));
    const recipients = allRecipients.slice(offset, offset + 100);
    let sent = 0;
    let failed = 0;
    for (let i = 0; i < recipients.length; i += 5) {
      const batch = recipients.slice(i, i + 5);
      const results = await Promise.all(batch.map(async (user) => {
        try {
          await sendBrevoMessage(user.email || "", subject, message + "\n\nيمكنك إيقاف تحديثات البريد من إعدادات حسابك على JustCinema.");
          return { user, ok: true };
        } catch (error) {
          console.error("announcement Brevo delivery failed", { status: "failed", reason: error instanceof Error ? error.message : "unknown" });
          return { user, ok: false };
        }
      }));
      sent += results.filter((result) => result.ok).length;
      failed += results.filter((result) => !result.ok).length;
    }
    const nextOffset = offset + recipients.length;
    await writeAudit("email.announcement_batch", null, {
      sent, failed, remaining: Math.max(0, allRecipients.length - nextOffset), subject,
      status: failed ? (sent ? "partial" : "failed") : "sent",
    });
    return json({ sent, failed, remaining: Math.max(0, allRecipients.length - nextOffset), nextOffset, provider: "brevo" });
  }

  return json({ error: "Unknown action." }, 400);
});
