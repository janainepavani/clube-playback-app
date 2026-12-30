// Produção (só no Painel da Janaine): todas as músicas do Piano e do Trio, com os checks de cada etapa.
// O que já está no app se marca sozinho. O resto a Janaine marca aqui e fica em private/producao (só ela lê).
import { acervoRows, sameKey } from "./relatorio.js";

let C = null;
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

// id, nome no check, nome no filtro
const TRIO = [
  ["guia", "Piano guia", "Piano guia"],
  ["bat_ag", "Agendar baterista", "Agendar baterista", "bat", "Bateria"], ["bat_gr", "Gravada", "Bateria para gravar", "bat"], ["bat_ed", "Editada", "Bateria para editar", "bat"],
  ["bx_ag", "Agendar baixista", "Agendar baixista", "bx", "Baixo"], ["bx_gr", "Gravado", "Baixo para gravar", "bx"], ["bx_ed", "Editado", "Baixo para editar", "bx"],
  ["final", "Piano final", "Piano final"], ["mix", "Mix e master", "Mix e master"], ["video", "Vídeo com letra", "Vídeo com letra"],
  ["sheet", "Sheet music", "Sheet music"], ["mel", "Partitura da melodia", "Partitura da melodia"],
  ["letra", "Folha de letra", "Folha de letra"], ["nutror", "Publicado no Nutror", "Publicar no Nutror"], ["site", "Venda avulsa no site", "Venda avulsa no site"], ["app", "Publicado no app", "Publicar no app"]];
const PIANO = [["grav", "Gravação, mix e master", "Gravar (Piano)"], ["video", "Vídeo com letra", "Vídeo com letra"], ["letra", "Folha de letra", "Folha de letra"], ["nutror", "Publicado no Nutror", "Publicar no Nutror"], ["site", "Venda avulsa no site", "Venda avulsa no site"], ["app", "Publicado no app", "Publicar no app"]];
const REC = ["guia", "bat_ag", "bat_gr", "bat_ed", "bx_ag", "bx_gr", "bx_ed", "final", "mix", "grav"];
const CHAIN = { bat: ["bat_ag", "bat_gr", "bat_ed"], bx: ["bx_ag", "bx_gr", "bx_ed"] };
// edição da bateria e do baixo: fica só na ficha da música, sem quadro no topo nem no resumo do e-mail
const NOBOX = ["bat_ed", "bx_ed"];
const stepsOf = fmt => fmt === "trio" ? TRIO : PIANO;

// O que se sabia no fim de setembro das músicas em andamento, e folhas/partituras já feitas
const BAT = ["guia", "bat_ag", "bat_gr", "bat_ed"], ALLREC = [...BAT, "bx_ag", "bx_gr", "bx_ed", "final"];
const START = {
  "trio:chega-de-saudade": { on: [...BAT, "bx_ag"], datas: { bx: "2026-10-02" } }, "trio:mas-que-nada": { on: BAT },
  "trio:bem-que-se-quis": { on: ALLREC }, "trio:veja-bem-meu-bem": { on: ALLREC }
};
const DONE = { "trio:sozinho": ["sheet"], "trio:tocando-em-frente": ["sheet"], "piano:acaso": ["letra"], "piano:wave": ["letra"], "piano:vilarejo": ["letra"] };

// À venda avulsa em janainepavani.com/trioplayback e /pianoplayback, conferido em 26/12/2026
const SITE_TRIO = `As rosas não falam|É preciso saber viver|Eu sei que vou te amar|Força estranha|Onde anda você|Palco|Romaria|Sangrando|Se eu quiser falar com Deus|Travessia|Você é linda|Wave`;
const SITE_PIANO = `Acaso|Água de beber|A cruz e a espada|A felicidade|Amado|A noite do meu bem|Aos nossos filhos|A paz|Aquarela|A sua|Bandolins|Bem que se quis|Caminhos cruzados|Certas coisas|Céu de Santo Amaro|Cheiro de amor|Chega de saudade|Codinome beija-flor|Coleções|Como é grande o meu amor por você|Corcovado|Correnteza|Deixa|De janeiro a janeiro|Depois|Devolva-me|Dia branco|É com esse que eu vou|Emoções|Encontros e despedidas|Happy Xmas / Então é Natal|É preciso saber viver|Eu apenas queria que você soubesse|Eu te devoro|Evidências|Fico assim sem você|Foi assim|Fullgas|Gita|Gostava tanto de você|Hino Nacional Brasileiro|Insensatez|João e Maria|La belle de jour|Lambada de serpente|Lamento sertanejo|Lembra de mim|Mania de você|Mas que nada|Me deixas louca|Menino do Rio|Meu erro|Morena dos olhos d'água|Muito romântico|Nada será como antes|Nossa Senhora|O circo místico|Odeon|Olha|Oração ao tempo|O sol nascerá|Trenzinho caipira|Palco|Ponteio|Porto solidão|Pra você dar o nome|Por onde andei|Quem sabe isso quer dizer amor|Quem te viu, quem te vê|Retrato em branco e preto|Ronda|Samba de verão|Samba em prelúdio|Sampa|Sapato velho|Será|Se todos fossem iguais a você|Sinais de fogo|Sobre todas as coisas|Sozinho|Travessia|Trem bala|Trevo|Veludo cor marrom|Vilarejo|Vitoriosa`;
let SITE = null; // montado ao abrir

const nameKey = s => C.slug(s).replace(/(^|-)ii($|-)/g, "$12$2");
// mesma música nas duas formações, mesmo com o nome um pouco diferente
const pairKey = s => nameKey(s).replace(/-so-nice$/, "");
const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const fmtD = s => s ? s.slice(8, 10) + "/" + s.slice(5, 7) + "/" + s.slice(0, 4) : "";
const splitTons = s => String(s || "").split(/[\/,;\s]+/).map(t => t.trim()).filter(Boolean).map(t => t.charAt(0).toUpperCase() + t.slice(1));

export function openProducao(ctx) {
  C = ctx; SITE = new Set([...SITE_TRIO.split("|").map(n => "trio:" + nameKey(n)), ...SITE_PIANO.split("|").map(n => "piano:" + nameKey(n))]);
  const S = Object.assign({ fmt: "all", sit: "all", step: "", q: "", open: [], y: 0 }, ctx.state || {});
  if (NOBOX.includes(S.step)) S.step = "";
  let DATA = null, EXTRA = [], err = "", adding = null;
  const root = el("div", "lote"); root.style.cssText = "position:fixed;inset:0;z-index:30;background:var(--ink);overflow:auto";
  const box = el("div", "stack"); box.style.cssText = "max-width:760px;margin:0 auto;padding:calc(18px + env(safe-area-inset-top)) 18px calc(60px + env(safe-area-inset-bottom))";
  root.append(el("style", "", `
    .pd-row{background:var(--surface);border:1px solid var(--line);border-radius:12px}
    .pd-head{display:flex;gap:10px;align-items:center;width:100%;text-align:left;background:none;border:0;padding:12px 14px;min-height:56px}
    .pd-head .n{flex:1;min-width:0;font-weight:600;overflow-wrap:anywhere}
    .pd-body{border-top:1px solid var(--line);padding:6px 14px 14px;display:flex;flex-direction:column}
    .pd-ck{color:var(--cream);font-size:16px;display:flex;gap:12px;align-items:center;min-height:44px;cursor:pointer}
    .pd-ck input{width:22px;height:22px;flex:none;margin:0;accent-color:var(--bronze)}
    .pd-ck.auto{cursor:default}
    .pd-grp{border-left:2px solid var(--line);padding-left:12px;margin:4px 0}
    .pd-steps{display:grid;grid-template-columns:repeat(auto-fill,minmax(105px,1fr));gap:6px}
    .pd-st{text-align:left;background:var(--raised);border:1px solid var(--line);border-radius:10px;padding:8px 10px}
    .pd-st b{display:block;font-size:22px;line-height:1.1}.pd-st span{font-size:13px;color:var(--muted)}
    .pd-st[aria-pressed=true]{background:var(--wine);border-color:var(--bronze)}.pd-st[aria-pressed=true] span{color:var(--cream)}`), box);
  document.body.appendChild(root); document.body.style.overflow = "hidden";
  const close = () => { if (mailT) mandaResumo(); root.remove(); document.body.style.overflow = ""; };
  const keep = () => ({ fmt: S.fmt, sit: S.sit, step: S.step, q: S.q, open: S.open, y: root.scrollTop });

  function songs() {
    const all = (DATA && DATA.songs) || {};
    const rows = acervoRows(C, EXTRA).map(r => ({ ...r, key: r.fmt + ":" + nameKey(r.base), listed: !r.soApp }));
    const has = new Set(rows.map(r => r.key));
    for (const [key, d] of Object.entries(all)) if (d && d.nova && !has.has(key))
      rows.push({ fmt: d.nova.fmt, name: d.nova.name, key, tons: [], appKeys: [], hasSheet: [], hasMel: [], foraTons: [], inApp: false, nova: true });
    return rows.map(r => {
      const d = all[r.key] || {}; const st = START[r.key];
      const o = { ...r, d, nova: !!r.nova || !!d.nova, listTons: r.tons };
      if (d.nova) o.nova = true;
      if (!o.tons.length) { o.semLista = true; o.tons = d.tons && d.tons.length ? d.tons : r.appKeys; }
      const falta = o.tons.filter(t => !(r.vKeys || []).some(k => sameKey(k, t)));
      o.appFalta = falta;
      const appOk = r.inApp && (r.vKeys || []).length > 0 && !falta.length;
      // música nova começa do zero; a que já é do acervo conta como gravada e publicada no Nutror
      const publicada = !st && !d.nova && r.listed || appOk;
      const steps = d.steps || {}; const done0 = DONE[r.key] || [];
      const val = (id, tom) => {
        const k = tom ? id + ":" + tom : id;
        if (id === "app") return { on: appOk, auto: true };
        if ((id === "video" || REC.includes(id)) && appOk) return { on: true, auto: true };
        if (id === "letra" && r.letra) return { on: true, auto: true };
        if (id === "sheet" && tom && r.hasSheet.some(x => sameKey(x, tom))) return { on: true, auto: true };
        if (id === "mel" && tom && r.hasMel.some(x => sameKey(x, tom))) return { on: true, auto: true };
        if (k in steps) return { on: !!steps[k] };
        if (st && !appOk && id !== "site") return { on: st.on.includes(id) };
        if (id === "site") return { on: SITE.has(r.key) };
        if (done0.includes(id)) return { on: true };
        return { on: publicada && (REC.includes(id) || id === "video" || (id === "nutror" && r.listed && !st)) };
      };
      o.val = val;
      o.checks = [];
      for (const s of stepsOf(o.fmt)) {
        if ((s[0] === "sheet" || s[0] === "mel") && o.tons.length) for (const t of o.tons) o.checks.push({ id: s[0], tom: t, s, ...val(s[0], t) });
        else o.checks.push({ id: s[0], s, ...val(s[0]) });
      }
      o.datas = { ...(st && !appOk ? st.datas : {}), ...(d.datas || {}) };
      o.conferir = !!st && !appOk && !d.steps && !d.datas;
      o.gravada = o.checks.filter(c => REC.includes(c.id)).every(c => c.on);
      o.n = o.checks.filter(c => c.on).length; o.ok = o.n === o.checks.length;
      const nx = o.checks.find(c => !c.on); o.next = nx ? nx.s[2] + (nx.tom ? " em " + nx.tom : "") : "";
      o.late = ["bat", "bx"].filter(g => o.fmt === "trio" && o.datas[g] && o.datas[g] < today() && val(g + "_ag").on && !val(g + "_gr").on);
      return o;
    }).sort((a, b) => C.norm(a.name).localeCompare(C.norm(b.name)) || (a.fmt < b.fmt ? 1 : -1));
  }
  // falta esta etapa? "Para gravar" só conta depois de agendada; "para editar", só depois de gravada;
  // "Mix e master" (Trio) só depois da bateria e do baixo gravados
  function needs(o, id) {
    const cs = o.checks.filter(c => c.id === id); if (!cs.length || cs.every(c => c.on)) return false;
    if (id === "mix" && o.fmt === "trio") return o.val("bat_gr").on && o.val("bx_gr").on;
    const m = /^(bat|bx)_(gr|ed)$/.exec(id); if (!m) return true;
    return o.val(m[1] + (m[2] === "gr" ? "_ag" : "_gr")).on;
  }

  function checkHtml(o, c, label) {
    return `<label class="pd-ck ${c.auto ? "auto" : ""}"><input type="checkbox" data-ck="${c.id}" data-tom="${C.esc(c.tom || "")}" data-key="${C.esc(o.key)}" ${c.on ? "checked" : ""} ${c.auto ? "disabled" : ""}>
      <span>${C.esc(label)}${c.auto ? `<span class="small muted">  ·  ${c.id === "app" ? (c.on ? "automático" : o.inApp && o.appFalta.length ? "falta o tom " + C.esc(o.appFalta.join(", ")) : "marca sozinho quando subir") : "já está no app"}</span>` : ""}</span></label>`;
  }
  function body(o) {
    let h = "", g = "";
    for (const c of o.checks) {
      const grp = c.s[3] || "";
      if (g && grp !== g) { h += "</div>"; g = ""; }
      if (grp && grp !== g) { h += `<div class="pd-grp"><b class="small">${c.s[4]}</b>`; g = grp; }
      h += checkHtml(o, c, c.s[1] + (c.tom ? " em " + c.tom : ""));
      if (/_ag$/.test(c.id)) h += `<label class="small muted hrow" style="gap:8px;margin:0 0 6px 34px">Data <input type="date" class="field" style="width:auto;padding:6px 8px" data-dt="${grp}" data-key="${C.esc(o.key)}" value="${C.esc(o.datas[grp] || "")}"></label>`;
    }
    if (g) h += "</div>";
    return `<div class="pd-body">${o.conferir ? `<p class="small" style="color:var(--warn);margin:6px 0">Conferir: isto é o que eu sabia no fim de setembro. Acerte os checks e este aviso some.</p><div><button class="btn sm" data-p="conf" data-key="${C.esc(o.key)}">Está certo assim</button></div>` : ""}${h}
      ${o.semLista ? `<label class="small muted" style="margin-top:8px">Tons (separados por barra, ex.: D/G)<input class="field" data-tons data-key="${C.esc(o.key)}" value="${C.esc(o.tons.join("/"))}"></label>` : ""}
      <label class="small muted" style="margin-top:8px">Anotação<textarea class="field" rows="2" data-nota data-key="${C.esc(o.key)}">${C.esc(o.d.nota || "")}</textarea></label>
      <div class="hrow" style="margin-top:10px">${o.inApp ? `<button class="btn sm" data-p="open" data-id="${o.id}">Abrir a ficha no app</button>` : `<button class="btn sm" data-p="new" data-key="${C.esc(o.key)}">Cadastrar no app</button>`}
        ${o.nova && !o.inApp ? `<button class="btn sm danger" data-p="rm" data-key="${C.esc(o.key)}">Tirar da lista</button>` : ""}</div></div>`;
  }
  const F = f => f === "trio" ? "Trio" : "Piano";
  function rowHtml(o) {
    const op = S.open.includes(o.key);
    return `<div class="pd-row"><button class="pd-head" data-p="tg" data-key="${C.esc(o.key)}" aria-expanded="${op}"><span class="n">${C.esc(o.name)}  <span class="pill fmt-${o.fmt}">${F(o.fmt)}</span>${o.conferir ? `  <span class="pill warn">conferir</span>` : ""}
      <br><span class="small muted" style="font-weight:500">${o.tons.length ? "Tons: " + C.esc(o.tons.join(" / ")) + "  ·  " : ""}${o.gravada ? "Já gravada" : "Gravação não terminada"}</span>
      ${o.late.map(g => `<br><span class="small" style="color:var(--bad)">${g === "bat" ? "Bateria agendada" : "Baixo agendado"} para ${fmtD(o.datas[g])}, ainda sem marcar como ${g === "bat" ? "gravada" : "gravado"}</span>`).join("")}
      ${o.next ? `<br><span class="small" style="color:var(--warn);font-weight:500">Próximo: ${C.esc(o.next)}</span>` : ""}${o.d.nota && !op ? `<br><span class="small muted" style="font-weight:500">${C.esc(o.d.nota)}</span>` : ""}</span>
      <span class="pill ${o.ok ? "ok" : ""}">${o.n} de ${o.checks.length}</span></button>${op ? body(o) : ""}</div>`;
  }
  const match = (o, q) => C.slug(o.name).replace(/-/g, "").includes(C.slug(q).replace(/-/g, ""));
  function listHtml(all) {
    const q = S.q.trim();
    if (q) { // a busca olha tudo, sem ligar para os filtros, para nunca esconder uma música que já existe
      const vis = all.filter(o => match(o, q)); const pairs = {};
      vis.forEach(o => { (pairs[pairKey(o.name)] = pairs[pairKey(o.name)] || []).push(o); });
      if (!vis.length) return `<div class="card"><b>"${C.esc(q)}" não está na lista, nem no Piano nem no Trio.</b><p class="small muted" style="margin:0">Se for música nova, inclua e ela já aparece com os checks vazios.</p><button class="btn primary" data-p="add" data-n="${C.esc(q)}">Incluir música nova</button></div>`;
      return Object.values(pairs).map(p => p.map(rowHtml).join("") + (new Set(p.map(o => o.fmt)).size === 1 && !all.some(o => o.fmt !== p[0].fmt && pairKey(o.name) === pairKey(p[0].name)) ? `<div class="hrow spread small muted" style="padding:0 6px 6px"><span>${C.esc(p[0].name)} ainda não existe no ${F(p[0].fmt === "trio" ? "piano" : "trio")}.</span><button class="btn sm ghost" data-p="add" data-n="${C.esc(p[0].name)}" data-f="${p[0].fmt === "trio" ? "piano" : "trio"}">Incluir no ${F(p[0].fmt === "trio" ? "piano" : "trio")}</button></div>` : "")).join("");
    }
    const vis = all.filter(o => (S.fmt === "all" || o.fmt === S.fmt) && inSit(o, S.sit) && (!S.step || needs(o, S.step)));
    return (vis.length > 0 ? `<div class="hrow spread"><span class="small muted">${vis.length} ${vis.length === 1 ? "música" : "músicas"}</span><button class="btn sm ghost" data-p="copy">Copiar esta lista</button></div>` : "") + (vis.map(rowHtml).join("") || `<p class="muted">Nenhuma música aqui.</p>`);
  }
  const inSit = (o, s) => s === "all" || (s === "prod" && !o.gravada) || (s === "late" && o.late.length) || (s === "ok" && o.ok);
  function addHtml() {
    if (!adding) return "";
    return `<div class="card" style="border-color:var(--bronze)"><b>Música nova</b>
      <label class="small muted">Nome<input class="field" id="an" value="${C.esc(adding.n)}"></label>
      <label class="small muted">Formação<select class="field" id="af"><option value="trio" ${adding.f === "trio" ? "selected" : ""}>Trio</option><option value="piano" ${adding.f === "piano" ? "selected" : ""}>Piano</option></select></label>
      <label class="small muted">Tons, se já souber (ex.: D/G; no Piano: feminina/intermediária/masculina)<input class="field" id="at"></label>
      <div class="hrow"><button class="btn primary" data-p="addok">Incluir</button><button class="btn" data-p="addno">Cancelar</button></div></div>`;
  }
  function render() {
    const y = root.scrollTop;
    const head = `<div class="hrow spread"><h1 class="title">Produção</h1><button class="btn sm" data-p="close">Fechar</button></div>`;
    if (err) { box.innerHTML = head + `<div class="card" style="border-color:var(--bad)"><b>${C.esc(err)}</b><button class="btn" data-p="retry">Tentar de novo</button></div>`; return; }
    if (!DATA) { box.innerHTML = head + `<p class="muted">Abrindo a lista...</p>`; return; }
    const all = songs(); const L = all.filter(o => S.fmt === "all" || o.fmt === S.fmt);
    const defs = [...(S.fmt !== "piano" ? TRIO : []), ...(S.fmt !== "trio" ? PIANO : [])].filter((s, i, a) => a.findIndex(x => x[0] === s[0]) === i && !NOBOX.includes(s[0]));
    const ord = ["grav", ...TRIO.map(s => s[0])]; defs.sort((a, b) => ord.indexOf(a[0]) - ord.indexOf(b[0]));
    const tab = (v, l) => `<button type="button" role="radio" aria-selected="${S.fmt === v}" data-fmt="${v}">${l}</button>`;
    const sits = [["all", "Tudo"], ["prod", "Gravação não terminada"], ["late", "Data passou"], ["ok", "Completas"]];
    box.innerHTML = head + `
      <input class="field" id="pq" type="search" placeholder="Procurar antes de gravar" aria-label="Procurar música" value="${C.esc(S.q)}">
      <div id="pfil" class="stack"${S.q.trim() ? ' style="display:none"' : ""}>
        <div class="tabs" role="radiogroup" aria-label="Formação">${tab("all", "Todas")}${tab("trio", "Trio")}${tab("piano", "Piano")}</div>
        <div class="hrow" style="gap:6px">${sits.map(([v, l]) => `<button class="btn sm ${S.sit === v ? "primary" : "ghost"}" aria-pressed="${S.sit === v}" data-sit="${v}">${l} (${L.filter(o => inSit(o, v)).length})</button>`).join("")}</div>
        <div><p class="small muted" style="margin:0 0 6px">O que falta. Toque para ver só essas músicas.</p>
        <div class="pd-steps">${defs.map(s => [s, L.filter(o => inSit(o, S.sit) && needs(o, s[0])).length]).filter(([s, n]) => n || S.step === s[0]).map(([s, n]) => `<button class="pd-st" data-step="${s[0]}" aria-pressed="${S.step === s[0]}"><b>${n}</b><span>${s[2]}</span></button>`).join("")}</div></div>
        ${adding ? "" : `<button class="btn" data-p="add" data-n="">Incluir música nova</button>`}</div>
      ${addHtml()}<div class="list" id="plist">${listHtml(all)}</div>
      ${mailOn === false ? `<p class="small muted">E-mail de segunda-feira: ainda não está ligado. Falta colar o endereço do script e a chave no Painel, em E-mail de aviso ao liberar.</p>` : mailOn ? `<p class="small muted">E-mail de segunda-feira: o resumo desta lista foi enviado ao script agora.</p>` : ""}`;
    root.scrollTop = y;
  }

  // grava só o que mudou; se não salvar, desfaz na tela e avisa
  function save(key, patch) {
    const cur = DATA.songs[key] || {}; const before = JSON.parse(JSON.stringify(cur));
    const nx = { ...cur, ...patch }; for (const k of ["steps", "datas"]) if (patch[k]) nx[k] = { ...(cur[k] || {}), ...patch[k] };
    DATA.songs[key] = nx; render();
    clearTimeout(mailT); mailT = setTimeout(mandaResumo, 8000);
    C.saveProd(key, patch).catch(e => {
      console.warn(e); DATA.songs[key] = before; if (!root.isConnected) { C.toast("Não salvou a última mudança da Produção."); return; }
      render(); C.toast("Não salvou: " + (e.code === "permission-denied" ? "o Firebase não deixou." : (e.message || e.code)) + " Desfiz a marcação.");
    });
  }
  // músicas em andamento: na primeira mudança, guarda junto o ponto de partida
  const base = o => o.conferir ? { steps: Object.fromEntries(o.checks.filter(c => !c.auto).map(c => [c.tom ? c.id + ":" + c.tom : c.id, c.on])), datas: o.datas } : {};
  // resumo para o e-mail de segunda: o script do Google guarda o último e envia
  let mailT = 0, mailOn = null;
  function resumo() {
    const all = songs(), nome = o => o.name + " (" + F(o.fmt) + ")", agenda = [];
    for (const o of all) for (const g of ["bat", "bx"]) if (o.fmt === "trio" && o.datas[g] && o.val(g + "_ag").on && !o.val(g + "_gr").on) agenda.push({ m: o.name, i: g === "bat" ? "bateria" : "baixo", d: o.datas[g] });
    const ord = ["grav", ...TRIO.map(s => s[0])], defs = [...TRIO, PIANO[0]].filter(s => !NOBOX.includes(s[0])).sort((a, b) => ord.indexOf(a[0]) - ord.indexOf(b[0]));
    const etapas = defs.map(s => { const L = all.filter(o => needs(o, s[0])); return { e: s[2], n: L.length, m: L.length <= 12 ? L.map(nome) : [] }; }).filter(x => x.n);
    const falta = o => o.checks.filter(c => REC.includes(c.id) && !c.on).length;
    const perto = all.filter(o => !o.gravada).sort((a, b) => falta(a) - falta(b)).slice(0, 8).map(o => ({ m: nome(o), p: o.next }));
    return { em: today(), agenda: agenda.sort((a, b) => a.d < b.d ? -1 : 1).slice(0, 30), etapas, perto };
  }
  function mandaResumo() { clearTimeout(mailT); mailT = 0; if (DATA) return C.sendResumo(resumo()).catch(e => { console.warn(e); return null; }); }
  const find = key => songs().find(o => o.key === key);

  async function load() {
    err = ""; DATA = null; render();
    try {
      const [d, x] = await Promise.all([C.getProd(), C.getExtras()]);
      EXTRA = x || []; DATA = { songs: (d && d.songs) || {} };
    } catch (e) { console.warn(e); err = e.code === "permission-denied" ? "O Firebase não deixou abrir esta lista. Confira se as regras do Firestore estão atualizadas." : "Não consegui abrir a lista. Confira a internet."; }
    if (!root.isConnected) return;
    render(); if (S.y) root.scrollTop = S.y;
    if (DATA) { mailOn = await mandaResumo(); if (root.isConnected && !box.contains(document.activeElement)) render(); }
  }

  root.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; const p = b.dataset.p, key = b.dataset.key;
    if (b.dataset.fmt) { S.fmt = b.dataset.fmt; if (S.step && !(S.fmt === "all" || stepsOf(S.fmt).some(s => s[0] === S.step))) S.step = ""; render(); }
    else if (b.dataset.sit) { S.sit = b.dataset.sit; render(); }
    else if (b.dataset.step) { S.step = S.step === b.dataset.step ? "" : b.dataset.step; render(); if (S.step) box.querySelector("#plist").scrollIntoView({ block: "start" }); }
    else if (p === "close") close();
    else if (p === "retry") load();
    else if (p === "tg") { S.open = S.open.includes(key) ? S.open.filter(k => k !== key) : [...S.open, key]; render(); }
    else if (p === "conf") save(key, base(find(key)));
    else if (p === "open") { const st = keep(); close(); C.openSong(b.dataset.id, st); }
    else if (p === "new") { const o = find(key), st = keep(); close(); C.newSong(o.name, o.fmt, o.fmt === "piano" ? o.tons.map((t, i) => /^[FIM]-/.test(t) || o.tons.length !== 3 ? t : "FIM"[i] + "-" + t) : o.tons, o.bpmSug || "", st); }
    else if (p === "rm") { if (confirm("Tirar \"" + find(key).name + "\" da lista? Os checks dela somem.")) save(key, { nova: null }); }
    else if (p === "copy") {
      const vis = songs().filter(o => (S.fmt === "all" || o.fmt === S.fmt) && inSit(o, S.sit) && (!S.step || needs(o, S.step)));
      navigator.clipboard.writeText(vis.map(o => o.name + (S.fmt === "all" ? " (" + F(o.fmt) + ")" : "") + (o.tons.length ? ": " + o.tons.join(" / ") : "")).join("\n")).then(() => C.toast("Lista copiada."), () => C.toast("Não consegui copiar."));
    }
    else if (p === "add") { adding = { n: b.dataset.n || "", f: b.dataset.f || (S.fmt === "piano" ? "piano" : "trio") }; render(); const i = box.querySelector("#an"); i.scrollIntoView({ block: "center" }); i.focus(); }
    else if (p === "addno") { adding = null; render(); }
    else if (p === "addok") {
      const n = box.querySelector("#an").value.trim().replace(/\s+/g, " "), f = box.querySelector("#af").value, tons = splitTons(box.querySelector("#at").value);
      if (!C.slug(n)) return C.toast("Escreva o nome da música.");
      const k = f + ":" + nameKey(n); const ex = songs().find(o => o.fmt === f && (o.key === k || pairKey(o.name) === pairKey(n)));
      adding = null; S.q = n;
      if (ex) { S.open = [ex.key]; S.q = ex.name; render(); return C.toast(ex.name + " já está na lista do " + F(f) + "."); }
      S.open = [k]; const nm = n.charAt(0).toLocaleUpperCase("pt-BR") + n.slice(1);
      save(k, { nova: { name: nm, fmt: f }, tons, steps: Object.fromEntries(stepsOf(f).filter(s => s[0] !== "app").map(s => [s[0], false])) });
    }
  });
  root.addEventListener("change", e => {
    const t = e.target, key = t.dataset.key; if (!key) return; const o = find(key), b0 = base(o);
    if (t.dataset.ck) {
      const id = t.dataset.ck, on = t.checked, steps = { ...(b0.steps || {}) };
      const ch = Object.values(CHAIN).find(c => c.includes(id));
      // gravada = já foi agendada; desmarcar gravada desmarca editada
      if (ch) ch.forEach((x, i) => { const at = ch.indexOf(id); if (i === at) steps[x] = on; else if (on ? i < at : i > at) steps[x] = on; });
      else steps[t.dataset.tom ? id + ":" + t.dataset.tom : id] = on;
      save(key, { ...b0, steps });
    } else if (t.dataset.dt) {
      const g = t.dataset.dt; save(key, { ...b0, datas: { ...(b0.datas || {}), [g]: t.value }, ...(t.value ? { steps: { ...(b0.steps || {}), [g + "_ag"]: true } } : {}) });
    } else if ("nota" in t.dataset) save(key, { nota: t.value.trim() });
    else if ("tons" in t.dataset) save(key, { tons: splitTons(t.value) });
  });
  root.addEventListener("input", e => {
    if (e.target.id !== "pq") return; S.q = e.target.value; // troca só a lista, para o teclado e o ditado não se perderem
    box.querySelector("#pfil").style.display = S.q.trim() ? "none" : ""; box.querySelector("#plist").innerHTML = listHtml(songs());
  });
  load();
}
