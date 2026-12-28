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

let gmailAccessToken = "";
let gmailAccessTokenExpiresAt = 0;

async function getGmailAccessToken() {
  if (gmailAccessToken && Date.now() < gmailAccessTokenExpiresAt - 60_000) return gmailAccessToken;
  const clientId = Deno.env.get("GOOGLE_CLIENT_ID");
  const clientSecret = Deno.env.get("GOOGLE_CLIENT_SECRET");
  const refreshToken = Deno.env.get("GOOGLE_REFRESH_TOKEN");
  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error("Gmail is not configured. Add the Google OAuth secrets in Supabase.");
  }
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.access_token) {
    console.error("Google token refresh failed", { status: response.status, error: result.error || "unknown" });
    throw new Error("تعذر الاتصال بحساب Gmail. راجع إعدادات Google OAuth في Supabase.");
  }
  gmailAccessToken = result.access_token;
  gmailAccessTokenExpiresAt = Date.now() + Math.max(60, Number(result.expires_in) || 3600) * 1000;
  return gmailAccessToken;
}

function base64Url(value: string) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function sendGmailMessage(to: string, subject: string, message: string) {
  const from = Deno.env.get("GOOGLE_SENDER_EMAIL");
  if (!from || /[\r\n]/.test(from)) throw new Error("عنوان Gmail المرسل غير مضبوط في إعدادات Supabase.");
  if (/[\r\n]/.test(to) || /[\r\n]/.test(subject)) throw new Error("Invalid email header.");
  const mime = [
    `From: "Just Cinema" <${from}>`,
    `To: ${to}`,
    `Subject: =?UTF-8?B?${btoa(String.fromCharCode(...new TextEncoder().encode(subject)))}?=`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    btoa(String.fromCharCode(...new TextEncoder().encode(message))),
  ].join("\r\n");
  const accessToken = await getGmailAccessToken();
  const response = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ raw: base64Url(mime) }),
  });
  if (!response.ok) {
    const providerError = await response.json().catch(() => ({}));
    console.error("Gmail send failed", { status: response.status, reason: providerError.error?.status || "unknown" });
    throw new Error(response.status === 401 ? "انتهت صلاحية ربط Gmail. جدّد الاتصال بحساب Google." : "رفض Gmail إرسال الرسالة. راجع صلاحيات الإرسال وحالة الحساب.");
  }
  return await response.json().catch(() => ({}));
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

  let body: { action?: string; subject?: string; message?: string; userId?: string; offset?: number; name?: string };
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
    await writeAudit("users.list", null, { returned: publicUsers.length, groupedAccounts: users.length - publicUsers.length, truncated: usersTruncated });
    return json({
      users: publicUsers,
      optedInCount: publicUsers.filter((user) => user.emailUpdates && user.confirmed && user.email).length,
      rawAccountCount: users.length,
      truncated: usersTruncated,
    });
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
      .select("id,name,email,display_name,emoji")
      .eq("active", true)
      .order("id", { ascending: true });
    if (error) return { error };
    const vips = (data || []).map((row) => ({
      name: String(row.name || "").trim(),
      email: String(row.email || "").trim(),
      displayName: String(row.display_name || "").trim(),
      emoji: String(row.emoji || "").trim()
    }));
    return { vips, names: vips.map((v) => v.name).filter(Boolean) };
  };

  if (body.action === "list-vips") {
    const listed = await vipList();
    if (listed.error) return json({ error: "تعذر تحميل قائمة الـ VIP." }, 503);
    return json({ names: listed.names, vips: listed.vips });
  }

  if (body.action === "grant-vip" || body.action === "revoke-vip") {
    const name = String(body.name || "").trim().slice(0, 120);
    const email = String(body.email || "").trim().toLowerCase().slice(0, 200);
    const displayName = String(body.displayName || "").trim().slice(0, 60);
    const emoji = Array.from(String(body.emoji || "").trim()).slice(0, 4).join("");
    if (!name && !email) return json({ error: "empty_name" }, 400);
    const granting = body.action === "grant-vip";

    // Find the row by email when we have one (that is the stable key), else by name.
    let existing: { id: number } | null = null;
    if (email) {
      const byEmail = await adminClient.from("vip_names").select("id").eq("email", email).limit(1);
      if (byEmail.error) return json({ error: "تعذر تحديث الـ VIP." }, 503);
      existing = (byEmail.data || [])[0] || null;
    }
    if (!existing && name) {
      const byName = await adminClient.from("vip_names").select("id").eq("name", name).limit(1);
      if (byName.error) return json({ error: "تعذر تحديث الـ VIP." }, 503);
      existing = (byName.data || [])[0] || null;
    }

    if (existing) {
      const patch = granting
        ? { active: true, name, display_name: displayName || null, emoji: emoji || null, email: email || null }
        : { active: false, display_name: null, emoji: null };
      const { error } = await adminClient.from("vip_names").update(patch).eq("id", existing.id);
      if (error) return json({ error: "تعذر تحديث الـ VIP." }, 503);
    } else {
      if (!granting) return json({ error: "not_found" }, 404);
      const inserted = await adminClient
        .from("vip_names")
        .insert({ name, email: email || null, display_name: displayName || null, emoji: emoji || null, active: true })
        .select("id");
      if (inserted.error) return json({ error: "تعذر إضافة الـ VIP." }, 503);
    }

    await writeAudit(granting ? "vip.grant" : "vip.revoke", null, {
      name, email, displayName, emoji
    });
    const after = await vipList();
    if (after.error) return json({ ok: true, names: [], vips: [] });
    return json({ ok: true, names: after.names, vips: after.vips });
  }

  const subject = String(body.subject || "").trim().slice(0, 120);
  const message = String(body.message || "").trim().slice(0, 1500);
  if (body.action === "send-individual") {
    if (!body.userId || !subject || !message) return json({ error: "User, subject and message are required." }, 400);
    if (!Deno.env.get("GOOGLE_CLIENT_ID") || !Deno.env.get("GOOGLE_CLIENT_SECRET") || !Deno.env.get("GOOGLE_REFRESH_TOKEN") || !Deno.env.get("GOOGLE_SENDER_EMAIL")) {
      return json({ error: "إرسال Gmail غير مُعد بعد. أضف إعدادات Google OAuth في Supabase أولًا." }, 503);
    }
    const { data: target, error: targetError } = await adminClient.auth.admin.getUserById(body.userId);
    if (targetError || !target.user?.email || !target.user.email_confirmed_at) return json({ error: "Confirmed recipient not found." }, 404);
    try {
      await sendGmailMessage(target.user.email, subject, message);
      await writeAudit("email.individual", body.userId, { status: "sent", subject });
      return json({ sent: true, provider: "gmail" });
    } catch (error) {
      console.error("individual Gmail delivery failed", error);
      await writeAudit("email.individual", body.userId, { status: "failed", subject });
      return json({ error: error instanceof Error ? error.message : "تعذر إرسال الرسالة عبر Gmail." }, 502);
    }
  }

  if (body.action === "send-announcement") {
    if (!(await loadUsers())) return json({ error: "Could not load user accounts." }, 500);
    if (usersTruncated) return json({ error: "Recipient list exceeds the safe 10,000-account limit. No announcement was sent." }, 503);
    if (!subject || !message) return json({ error: "Subject and message are required." }, 400);
    if (!Deno.env.get("GOOGLE_CLIENT_ID") || !Deno.env.get("GOOGLE_CLIENT_SECRET") || !Deno.env.get("GOOGLE_REFRESH_TOKEN") || !Deno.env.get("GOOGLE_SENDER_EMAIL")) {
      return json({ error: "إرسال Gmail غير مُعد بعد. أضف إعدادات Google OAuth في Supabase أولًا." }, 503);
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
          await sendGmailMessage(user.email || "", subject, message + "\n\nيمكنك إيقاف تحديثات البريد من إعدادات حسابك على JustCinema.");
          return { user, ok: true };
        } catch (error) {
          console.error("announcement Gmail delivery failed", { status: "failed", reason: error instanceof Error ? error.message : "unknown" });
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
    return json({ sent, failed, remaining: Math.max(0, allRecipients.length - nextOffset), nextOffset, provider: "gmail" });
  }

  return json({ error: "Unknown action." }, 400);
});
