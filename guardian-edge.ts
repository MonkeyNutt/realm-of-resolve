import { gateway } from "./guardian-gateway.mjs";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Expose-Headers": "date",
  "Cache-Control": "no-store",
};
const reply = (data: any) => Response.json(data, { headers, status: data.error ? data.status || 400 : 200 });

async function rpc(name: string, args: unknown) {
  if (name !== "realm" && name !== "realm_verified") throw Error("Invalid RPC");
  const key = Deno.env.get(name === "realm" ? "SUPABASE_ANON_KEY" : "SUPABASE_SERVICE_ROLE_KEY");
  if (!key) throw Error("Missing server configuration");
  const result = await fetch(Deno.env.get("SUPABASE_URL") + "/rest/v1/rpc/" + name, {
    method: "POST",
    headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  if (!result.ok) throw Error("RPC unavailable");
  return result.json();
}

Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response(null, { headers });
  if (req.method !== "POST" || !req.headers.get("content-type")?.startsWith("application/json"))
    return reply({ error: "JSON POST required", status: 400 });
  try {
    const raw = await req.text();
    if (raw.length > 2200000) return reply({ error: "Save too large", status: 413 });
    const body = JSON.parse(raw);
    if (!["guardian_start", "save"].includes(body?.action) || typeof body.token !== "string" ||
        !/^[a-f0-9]{64}$/.test(body.token) || typeof body.payload?.owner !== "string")
      return reply({ error: "Invalid account request", status: 400 });
    // realm authenticates the private sync key and owner before any replay.
    return reply(await gateway(rpc, body));
  } catch {
    return reply({ error: "Unable to verify save. Retry shortly.", status: 503 });
  }
});
