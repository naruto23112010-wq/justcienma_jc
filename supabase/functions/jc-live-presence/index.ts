import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  const url = Deno.env.get("SUPABASE_URL"), anon = Deno.env.get("SUPABASE_ANON_KEY"), service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anon || !service) return reply({ error: "Server configuration incomplete" }, 500);
  const auth = req.headers.get("Authorization") || "";
  const token = auth.match(/^Bearer\s+(.+)$/i)?.[1] || "";
  const publicClient = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
  const userClient = createClient(url, anon, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false, autoRefreshToken: false } });
  const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
  let userId: string | null = null;
  if (token && token !== anon) {
    const { data, error } = await publicClient.auth.getUser(token);
    if (error || !data.user) return reply({ error: "Invalid session" }, 401);
    userId = data.user.id;
  }
  let body: { action?: string; sessionId?: string; section?: string; eventId?: string };
  try { body = await req.json(); } catch { return reply({ error: "Invalid JSON" }, 400); }

  if (body.action === "heartbeat") {
    const sessionId = String(body.sessionId || "");
    if (!/^[a-zA-Z0-9_-]{8,100}$/.test(sessionId)) return reply({ error: "Invalid session id" }, 400);
    const { error } = await admin.from("jc_live_presence").upsert({
      session_id: sessionId, user_id: userId, section: String(body.section || "home").slice(0, 40), last_seen: new Date().toISOString(),
    }, { onConflict: "session_id" });
    if (error) return reply({ error: "Presence update failed" }, 500);
    return reply({ ok: true });
  }

  if (body.action === "record_login") {
    if (!userId) return reply({ error: "Sign-in required" }, 401);
    const eventId = String(body.eventId || "");
    if (!/^[0-9a-f-]{36}$/i.test(eventId)) return reply({ error: "Invalid event id" }, 400);
    const { error } = await admin.from("jc_login_events").upsert({ event_id: eventId, user_id: userId }, { onConflict: "event_id", ignoreDuplicates: true });
    if (error) { console.error("login event write failed", error); return reply({ error: "Login event could not be recorded" }, 500); }
    return reply({ ok: true });
  }

  if (body.action === "stats") {
    if (!userId) return reply({ error: "Owner sign-in required" }, 401);
    const { data: role, error: roleError } = await userClient.from("admin_roles").select("role").eq("user_id", userId).maybeSingle();
    if (roleError) return reply({ error: "Owner role lookup failed", code: roleError.code }, 500);
    if (role?.role !== "owner") return reply({ error: "Owner access required" }, 403);
    const cutoff = new Date(Date.now() - 180000).toISOString();
    const [{ data: active, error: presenceError }, { count: loginEventsTracked, error: loginError }] = await Promise.all([
      admin.from("jc_live_presence").select("session_id,user_id,section,last_seen").gte("last_seen", cutoff).limit(5000),
      admin.from("jc_login_events").select("event_id", { count: "exact", head: true }),
    ]);
    if (presenceError) return reply({ error: "Presence table is not installed yet" }, 503);
    if (loginError) return reply({ error: "Login analytics table is not installed yet" }, 503);
    let accountTotal = 0, accountsEverSignedIn = 0;
    for (let page = 1; ; page++) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) return reply({ error: "Account statistics unavailable" }, 503);
      accountTotal += data.users.length;
      accountsEverSignedIn += data.users.filter((u) => !!u.last_sign_in_at).length;
      if (data.users.length < 1000) break;
      if (page >= 100) return reply({ error: "Account count exceeded safe pagination limit" }, 503);
    }
    const accountIds = new Set((active || []).map((row) => row.user_id).filter(Boolean));
    const guestSessions = new Set((active || []).filter((row) => !row.user_id).map((row) => row.session_id));
    return reply({
      onlineTotal: accountIds.size + guestSessions.size, onlineAccounts: accountIds.size, onlineGuests: guestSessions.size,
      presence: active || [], accountTotal, accountsEverSignedIn, loginEventsTracked: loginEventsTracked ?? 0,
    });
  }
  return reply({ error: "Unknown action" }, 400);
});
