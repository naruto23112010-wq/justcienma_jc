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

  const adminClient = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: role, error: roleError } = await adminClient
    .from("admin_roles")
    .select("role")
    .eq("user_id", authData.user.id)
    .maybeSingle();

  if (roleError || role?.role !== "owner") return json({ error: "Owner access required." }, 403);

  let body: { action?: string; subject?: string; message?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid request body." }, 400);
  }

  const users: Array<{
    id: string;
    email?: string;
    email_confirmed_at?: string | null;
    created_at: string;
    user_metadata?: Record<string, unknown>;
  }> = [];

  for (let page = 1; page <= 10; page++) {
    const { data, error } = await adminClient.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) return json({ error: "Could not load user accounts." }, 500);
    const batch = data.users || [];
    users.push(...batch);
    if (batch.length < 1000) break;
  }

  const publicUsers = users.map((user) => ({
    id: user.id,
    email: user.email || "",
    confirmed: Boolean(user.email_confirmed_at),
    createdAt: user.created_at,
    emailUpdates: user.user_metadata?.email_updates === true,
  }));

  if (body.action === "list-users") {
    return json({
      users: publicUsers,
      optedInCount: publicUsers.filter((user) => user.emailUpdates && user.confirmed && user.email).length,
      truncated: users.length >= 10000,
    });
  }

  if (body.action === "send-announcement") {
    const subject = String(body.subject || "").trim().slice(0, 120);
    const message = String(body.message || "").trim().slice(0, 1500);
    if (!subject || !message) return json({ error: "Subject and message are required." }, 400);

    const resendKey = Deno.env.get("RESEND_API_KEY");
    const from = Deno.env.get("RESEND_FROM_EMAIL");
    if (!resendKey || !from) return json({ error: "Email provider is not configured yet." }, 503);

    const recipients = users
      .filter((user) => user.email && user.email_confirmed_at && user.user_metadata?.email_updates === true)
      .slice(0, 100);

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
          return response.ok;
        } catch {
          return false;
        }
      }));
      sent += results.filter(Boolean).length;
      failed += results.filter((ok) => !ok).length;
    }

    return json({ sent, failed, remaining: Math.max(0, users.filter((user) => user.email && user.email_confirmed_at && user.user_metadata?.email_updates === true).length - recipients.length) });
  }

  return json({ error: "Unknown action." }, 400);
});
