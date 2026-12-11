/* ================= 契斗 · 好友对战的联网 =================
   走 Supabase Realtime 的广播频道（九幽回廊排行榜那个 jiuyou 项目）：不建表、不碰数据库，只当一个传话的。
   频道名 qd-房间号；两台手机往里发小消息（操作、心跳），自己的消息不回给自己。
   库（supabase-js 的 UMD，约 220K）进了好友对战才加载：先用同目录的 sb.js，不行再用 jsdelivr。 */
const QDNET = (() => {
  const URL = 'https://ttmvtftgncavnocfvwrk.supabase.co', KEY = 'sb_publishable_Nbnc5vsX9YwHxRucF5Xo0A_sZxe7XvD';
  const SRC = ['sb.js', 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js'];
  let libP = null, cli = null, ch = null, state = 'off';
  function lib() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve(window.supabase);
    if (libP) return libP;
    libP = (async () => {
      for (const src of SRC) {
        try { await new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.async = true; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); } catch (e) { continue; }
        if (window.supabase && window.supabase.createClient) return window.supabase;
      }
      libP = null; throw new Error('没加载到联网库');
    })();
    return libP;
  }
  // 进频道：onMsg(消息)；onState(状态)；返回 true = 连上了
  async function join(code, onMsg, onState) {
    leave(); let sb; try { sb = await lib(); } catch (e) { return false; }
    cli = cli || sb.createClient(URL, KEY, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }, realtime: { params: { eventsPerSecond: 40 } } });
    const c = ch = cli.channel('qd-' + code, { config: { broadcast: { self: false, ack: true } } });
    c.on('broadcast', { event: 'm' }, p => { if (ch !== c) return; try { onMsg(p.payload); } catch (e) { console.error('qdnet', e); } });
    return new Promise(res => { let done = 0; const fin = v => { if (!done) { done = 1; res(v); } };
      c.subscribe(s => { if (ch !== c) return; state = s; onState && onState(s); if (s === 'SUBSCRIBED') fin(true); else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') fin(false); });
      setTimeout(() => fin(false), 15000); });
  }
  async function send(m) { const c = ch; if (!c) return false; try { return (await c.send({ type: 'broadcast', event: 'm', payload: m })) === 'ok'; } catch (e) { return false; } }
  function leave() { const c = ch; ch = null; state = 'off'; if (c && cli) { try { cli.removeChannel(c); } catch (e) { } } }
  return { join, send, leave, lib, get state() { return state; }, get on() { return !!ch; } };
})();
