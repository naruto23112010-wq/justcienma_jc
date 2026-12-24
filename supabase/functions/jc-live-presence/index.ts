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

  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anon || !service) return reply({ error: "Server configuration incomplete" }, 500);

  const auth = req.headers.get("Authorization") || "";
  const token = auth.match(/^Bearer\\s+(.+)$/i)?.[1] || "";
  const publicClient = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });
  const userClient = createClient(url, anon, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });

  let userId: string | null = null;
  if (token && token !== anon) {
    const { data, error } = await publicClient.auth.getUser(token);
    if (error || !data.user) return reply({ error: "Invalid session" }, 401);
    userId = data.user.id;
  }

  let body: { action?: string; sessionId?: string; section?: string };
  try { body = await req.json(); } catch { return reply({ error: "Invalid JSON" }, 400); }

  if (body.action === "heartbeat") {
    const sessionId = String(body.sessionId || "");
    if (!/^[a-zA-Z0-9_-]{8,100}$/.test(sessionId)) return reply({ error: "Invalid session id" }, 400);
    const section = String(body.section || "home").slice(0, 40);
    const { error } = await admin.from("jc_live_presence").upsert({
      session_id: sessionId, user_id: userId, section, last_seen: new Date().toISOString(),
    }, { onConflict: "session_id" });
    if (error) return reply({ error: "Presence update failed" }, 500);
    return reply({ ok: true });
  }

  if (body.action === "stats") {
    if (!userId) return reply({ error: "Owner sign-in required" }, 401);
    // Read only the caller's own role using their verified JWT; never expose the roles table.
    const { data: role, error: roleError } = await userClient
      .from("admin_roles").select("role").eq("user_id", userId).maybeSingle();
    if (roleError) {
      console.error("owner role lookup failed", { code: roleError.code, message: roleError.message });
      return reply({ error: "Owner role lookup failed", code: roleError.code }, 500);
    }
    if (role?.role !== "owner") return reply({ error: "Owner access required" }, 403);

    const cutoff = new Date(Date.now() - 60000).toISOString();
    const { data: active, error: presenceError } = await admin.from("jc_live_presence")
      .select("session_id,user_id,section,last_seen").gte("last_seen", cutoff).limit(5000);
    if (presenceError) return reply({ error: "Presence table is not installed yet" }, 503);
    const accountIds = new Set((active || []).map((row) => row.user_id).filter(Boolean));
    const guestSessions = new Set((active || []).filter((row) => !row.user_id).map((row) => row.session_id));
    return reply({
      onlineTotal: accountIds.size + guestSessions.size,
      onlineAccounts: accountIds.size,
      onlineGuests: guestSessions.size,
      presence: active || [],
    });
  }
  return reply({ error: "Unknown action" }, 400);
});