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

  let body: { action?: string; subject?: string; message?: string; userId?: string; offset?: number };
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
    const publicUsers = users.map((user) => ({
      id: user.id,
      email: user.email || "",
      confirmed: Boolean(user.email_confirmed_at),
      createdAt: user.created_at,
      lastSignInAt: user.last_sign_in_at || null,
      bannedUntil: user.banned_until || null,
      status: user.banned_until && new Date(user.banned_until).getTime() > Date.now()
        ? "banned"
        : user.email_confirmed_at ? "active" : "pending",
      emailUpdates: user.user_metadata?.email_updates === true,
      provider: user.app_metadata?.provider === "google" || (Array.isArray(user.app_metadata?.providers) && user.app_metadata.providers.includes("google")) ? "Google" : "بريد إلكتروني",
    }));
    await writeAudit("users.list", null, { returned: publicUsers.length, truncated: usersTruncated });
    return json({
      users: publicUsers,
      optedInCount: publicUsers.filter((user) => user.emailUpdates && user.confirmed && user.email).length,
      truncated: usersTruncated,
    });
  }

  if (body.action === "list-email-log") {
    const { data, error } = await adminClient
      .from("jc_email_log")
      .select("id,created_at,recipient_id,kind,subject,status")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) return json({ error: "Email log is not ready. Apply the admin-email-log.sql setup first." }, 503);
    await writeAudit("email_log.list", null, { returned: (data || []).length });
    return json({ logs: data || [] });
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

  const subject = String(body.subject || "").trim().slice(0, 120);
  const message = String(body.message || "").trim().slice(0, 1500);
  const resendKey = Deno.env.get("RESEND_API_KEY");
  const from = Deno.env.get("RESEND_FROM_EMAIL");
  if (body.action === "send-individual") {
    if (!body.userId || !subject || !message) return json({ error: "User, subject and message are required." }, 400);
    if (!resendKey || !from) return json({ error: "Email provider is not configured yet." }, 503);
    const { data: target, error: targetError } = await adminClient.auth.admin.getUserById(body.userId);
    if (targetError || !target.user?.email || !target.user.email_confirmed_at) return json({ error: "Confirmed recipient not found." }, 404);
    const html = `<div style="font-family:Arial,sans-serif;line-height:1.8;direction:rtl;text-align:right"><h2>${escapeHtml(subject)}</h2><p>${escapeHtml(message).replace(/\n/g, "<br>")}</p></div>`;
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [target.user.email], subject, html, text: `${subject}\n\n${message}` }),
      });
      const sent = response.ok;
      await adminClient.from("jc_email_log").insert({
        sender_id: authData.user.id, recipient_id: body.userId,
        kind: "individual", subject, status: sent ? "sent" : "failed",
      });
      await writeAudit("email.individual", body.userId, { status: sent ? "sent" : "failed" });
      if (!sent) return json({ error: "Email provider rejected the message." }, 502);
      return json({ sent: true });
    } catch {
      return json({ error: "Email provider request failed." }, 502);
    }
  }

  if (body.action === "send-announcement") {
    if (!(await loadUsers())) return json({ error: "Could not load user accounts." }, 500);
    // Never silently send a partial announcement when the account list exceeds the safe pagination cap.
    if (usersTruncated) return json({ error: "Recipient list exceeds the safe 10,000-account limit. No announcement was sent." }, 503);
    if (!subject || !message) return json({ error: "Subject and message are required." }, 400);

    if (!resendKey || !from) return json({ error: "Email provider is not configured yet." }, 503);

    const allRecipients = users.filter((user) => user.email && user.email_confirmed_at && user.user_metadata?.email_updates === true);
    const offset = Math.max(0, Math.min(allRecipients.length, Math.floor(Number(body.offset) || 0)));
    const recipients = allRecipients.slice(offset, offset + 100);

    const html = `<div style="font-family:Arial,sans-serif;line-height:1.8;direction:rtl;text-align:right">
      <h2>${escapeHtml(subject)}</h2>
      <p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>
      <hr><p style="color:#666;font-size:12px">يمكنك إيقاف تحديثات البريد من إعدادات حسابك على JustCinema.</p>
    </div>`;

    let sent = 0;
    let failed = 0;
    for (let i = 0; i < recipients.length; i += 5) {
      const batch = recipients.slice(i, i + 5);
      const results = await Promise.all(batch.map(async (user) => {
        try {
          const response = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${resendKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              from,
              to: [user.email],
              subject,
              html,
              text: `${subject}\n\n${message}\n\nيمكنك إيقاف تحديثات البريد من إعدادات حسابك على JustCinema.`,
            }),
          });
          return { user, ok: response.ok };
        } catch {
          return { user, ok: false };
        }
      }));
      await adminClient.from("jc_email_log").insert(results.map(({ user, ok }) => ({
        sender_id: authData.user.id, recipient_id: user.id,
        kind: "announcement", subject, status: ok ? "sent" : "failed",
      })));
      sent += results.filter((result) => result.ok).length;
      failed += results.filter((result) => !result.ok).length;
    }

    const nextOffset = offset + recipients.length;
    await writeAudit("email.announcement_batch", null, { sent, failed, remaining: Math.max(0, allRecipients.length - nextOffset) });
    return json({ sent, failed, remaining: Math.max(0, allRecipients.length - nextOffset), nextOffset });
  }

  return json({ error: "Unknown action." }, 400);
});
