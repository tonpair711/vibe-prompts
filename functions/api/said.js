// 影片檢查台的留言收件口：只收不給讀。通關碼在 Pages 環境變數 SAY_KEY，留言存 KV「SAID」，由 挑音效\收留言.py 讀
const out = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
export async function onRequestPost({ request, env }) {
  if (!env.SAY_KEY || request.headers.get("x-key") !== env.SAY_KEY) return out({ error: "通關碼不對" }, 403);
  const raw = await request.text();
  if (raw.length > 6000) return out({ error: "太長了" }, 413);
  let b; try { b = JSON.parse(raw); } catch { return out({ error: "格式不對" }, 400); }
  const s = (x, n) => String(x ?? "").slice(0, n);
  const id = s(b.id, 40).replace(/[^\w-]/g, "");
  if (!id || !s(b.say, 2000).trim()) return out({ error: "沒有內容" }, 400);
  await env.SAID.put("n:" + id, JSON.stringify({ id, at: new Date().toISOString(), video: s(b.video, 200), vid: s(b.vid, 200), t: Number(b.t) || 0, whole: !!b.whole, near: s(b.near, 100), say: s(b.say, 2000) }));
  return out({ ok: true });
}
