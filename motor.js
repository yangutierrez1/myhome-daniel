/* motor.js - visor 3D de moveis planejados, um ambiente por pagina (My Home Marcenaria).
   Medidas em cm. Cada pagina carrega este arquivo, monta os modulos com as funcoes abaixo
   e chama iniciar({...}). Padrao do Yan: MDF 15, fundo 6, caixa branca por dentro, cor por fora. */
const T = 1.5, FD = 0.6;
const MOD = [], OBJS = [];
const FERR_N = {
  dobradica:"Dobradiça TN click reta", puxador:"Puxador perfil preto slim", pistao:"Pistão FGVTN 60N (basculante)",
  tomb:"Articulador de porta tombante (par)", cabide:"Tubo cabideiro + 2 suportes", susp:"Suporte de armário suspenso (par)",
  sup:"Suporte invisível de prateleira", correr:"Kit porta de correr (roldanas + guia)", trilho:"Trilho de porta de correr (m)", pe:"Pé regulável", led:"Fita LED 3000K (m)", cesto:"Cesto de roupa para basculante", rodizio:"Rodízio de gavetão", tela:"Palha indiana (m²)", bau:"Pistão de baú (par)", portaTemp:"Porta-temperos aramado de puxar (20 cm)", maoFrancesa:"Mão-francesa invisível reforçada"
};
const ferrNome = k => k.startsWith("corr") ? `Corrediça telescópica ${k.slice(4)} cm (par)` : FERR_N[k] || k;

function novo(cod, nome, run, x0, tipo, nota){ const m = { cod, nome, run, x0, tipo, nota, pecas:[], ferr:{} }; MOD.push(m); return m; }
const ext = b => [b[1] - b[0], b[3] - b[2], b[5] - b[4]];
function fitaLen(b, modo){
  const e = ext(b), thin = e.indexOf(Math.min(...e));
  if (modo === "4"){ const o = e.filter((_, i) => i !== thin); return 2 * (o[0] + o[1]); }
  if (modo === "frente") return thin === 2 ? 0 : thin === 0 ? e[1] : e[0];
  if (modo === "topo") return thin === 1 ? 0 : thin === 0 ? e[2] : e[0];
  return 0;
}
function pc(m, nome, mat, b, o = {}){
  const p = { m, nome, mat, b, ...o };
  if (p.fita) p.fl = [p.fc || (mat === "branco" ? "branco" : mat), fitaLen(b, p.fita)];
  m.pecas.push(p); return p;
}
function fer(m, k, n = 1){ m.ferr[k] = Math.round(((m.ferr[k] || 0) + n) * 10) / 10; }

// ---------- caixa: branca por dentro; tamponamentos na cor (tE, tD = lados; tC = cima; tB = baixo; rod = rodapé recuado) ----------
function caixa(m, x0, W, y0, H, D, o = {}){
  const x1 = x0 + W, y1 = y0 + H, tm = o.tm || "cor";
  pc(m, "Lateral", "branco", [x0, x0 + T, y0, y1, 0, D], { fita:"frente" });
  pc(m, "Lateral", "branco", [x1 - T, x1, y0, y1, 0, D], { fita:"frente" });
  pc(m, "Base", "branco", [x0 + T, x1 - T, y0, y0 + T, 0, D], { fita:"frente" });
  pc(m, "Topo", "branco", [x0 + T, x1 - T, y1 - T, y1, 0, D], { fita:"frente" });
  if (!o.semFundo) pc(m, "Fundo", "branco6", [x0 + T, x1 - T, y0 + T, y1 - T, 0, FD]);
  const zf = D + (o.tz ?? T), ya = o.tB ? y0 - T : y0, yb = o.tC ? y1 + T : y1;
  if (o.tE) pc(m, "Tamponamento lateral", tm, [x0 - T, x0, o.ty0 ?? ya, yb, 0, zf], { fita:"4" });
  if (o.tD) pc(m, "Tamponamento lateral", tm, [x1, x1 + T, o.ty0 ?? ya, yb, 0, zf], { fita:"4" });
  if (o.tC) pc(m, "Tamponamento de cima", tm, [x0, x1, y1, y1 + T, 0, D], { fita:"4" });
  if (o.tB) pc(m, "Tamponamento de baixo", tm, [x0, x1, y0 - T, y0, 0, D], { fita:"4" });
  if (o.rod) pc(m, "Rodapé recuado", tm, [x0 + T, x1 - T, 0, y0, D - 6 - T, D - 6], { fita:"frente" });
  if (o.susp) fer(m, "susp", 1);
}
const prat = (m, x0, x1, y, D, nome = "Prateleira") => (fer(m, "sup", 4), pc(m, nome, "branco", [x0, x1, y, y + T, FD, D - 1], { fita:"frente" }));
const div = (m, x, y0, y1, D) => pc(m, "Divisória", "branco", [x, x + T, y0, y1, FD, D], { fita:"frente" });
const cabide = (m, x0, x1, y, D) => (fer(m, "cabide", 1), pc(m, "Cabideiro", "ferro", [x0, x1, y - 1.2, y + 1.2, D / 2 - 1.2, D / 2 + 1.2], { vis:1, cil:"x" }));

function porta(m, x0, w, y0, h, z, lado, o = {}){
  const mv = { tipo:"porta", hx:lado === "E" ? x0 : x0 + w, dir:lado === "E" ? -1 : 1, z };
  const px0 = x0 + 0.15, px1 = x0 + w - 0.15, py0 = y0 + 0.15, py1 = y0 + h - 0.15, mat = o.mat || "cor";
  pc(m, o.nome || "Porta", mat, [px0, px1, py0, py1, z, z + T], { mv, fita:"4" });
  if (!o.semPux){
    const L = h > 120 ? 40 : Math.min(15, h - 6), hx = lado === "E" ? px1 - 3 : px0 + 1.8;
    const hy = o.puxY ?? (h > 120 ? Math.max(py0 + 2, Math.min(py1 - L - 2, 100 - L / 2)) : o.alto ? py0 + 2 : py1 - L - 2);
    pc(m, "Puxador", "pux", [hx, hx + 1.2, hy, hy + L, z + T, z + T + 1.6], { vis:1, mv });
    fer(m, "puxador", 1);
  }
  fer(m, "dobradica", h <= 90 ? 2 : h <= 150 ? 3 : 4);
  return mv;
}
// porta de quadro com tela (palhinha): 2 montantes + 2 travessas de MDF e a tela por dentro
function portaTela(m, x0, w, y0, h, z, lado, o = {}){
  const mv = { tipo:"porta", hx:lado === "E" ? x0 : x0 + w, dir:lado === "E" ? -1 : 1, z }, f = o.f || 6, mat = o.mat || "cor";
  const a = x0 + 0.15, b = x0 + w - 0.15, c = y0 + 0.15, d = y0 + h - 0.15;
  pc(m, "Porta tela: montante", mat, [a, a + f, c, d, z, z + T], { mv, fita:"4", sw:w - 0.3 });
  pc(m, "Porta tela: montante", mat, [b - f, b, c, d, z, z + T], { mv, fita:"4", semChk:1 });
  pc(m, "Porta tela: travessa", mat, [a + f, b - f, c, c + f, z, z + T], { mv, fita:"4", semChk:1 });
  pc(m, "Porta tela: travessa", mat, [a + f, b - f, d - f, d, z, z + T], { mv, fita:"4", semChk:1 });
  pc(m, "Palha indiana", "tela", [a + f - 0.5, b - f + 0.5, c + f - 0.5, d - f + 0.5, z + 0.5, z + 0.8], { vis:1, mv });
  fer(m, "tela", Math.round((w - 2 * f) * (h - 2 * f) / 1e3) / 10);
  if (!o.semPux){ const L = h > 120 ? 40 : Math.min(15, h - 6), hx = lado === "E" ? b - 3.5 : a + 2.3;
    const hy = o.puxY ?? (h > 120 ? Math.max(c + 2, Math.min(d - L - 2, 100 - L / 2)) : o.alto ? c + 2 : d - L - 2);
    pc(m, "Puxador", "pux", [hx, hx + 1.2, hy, hy + L, z + T, z + T + 1.6], { vis:1, mv }); fer(m, "puxador", 1); }
  fer(m, "dobradica", h <= 90 ? 2 : h <= 150 ? 3 : 4);
  return mv;
}
// gaveta com frente sobreposta: x0..x0+w e y0..y0+h é a frente; caixa = vão - 2,7 (jeito do Yan)
function gaveta(m, x0, w, y0, h, D, o = {}){
  const z = o.z ?? D, sl = Math.max(25, Math.min(55, Math.floor((z - FD - 3) / 5) * 5));
  const mv = { tipo:"gaveta", dz:sl * 0.85 }, mat = o.mat || "cor";
  const cw = w - 2 * T - 2.7, bx = x0 + T + 1.35, by = y0 + 2.2, bh = Math.max(8, Math.min(o.bh ?? 99, h - 8)), z1 = z - 0.2, z0 = z1 - sl;
  pc(m, o.fx ? "Frente de gaveta interna" : "Frente de gaveta", mat, [...(o.fx ? [x0 + o.fx[0], x0 + o.fx[1]] : [x0 + 0.15, x0 + w - 0.15]), y0 + 0.15, y0 + h - 0.15, z, z + T], { mv, fita:"4" });
  if (!o.semPux){ const l = Math.min(30, w / 2), cx = x0 + w / 2, hy = y0 + h - 4.5;
    pc(m, "Puxador", "pux", [cx - l / 2, cx + l / 2, hy, hy + 1.2, z + T, z + T + 1.6], { vis:1, mv }); fer(m, "puxador", 1); }
  pc(m, "Gaveta: lateral", "branco", [bx, bx + T, by, by + bh, z0, z1], { mv, fita:"topo" });
  pc(m, "Gaveta: lateral", "branco", [bx + cw - T, bx + cw, by, by + bh, z0, z1], { mv, fita:"topo" });
  pc(m, "Gaveta: frente e fundo", "branco", [bx + T, bx + cw - T, by, by + bh, z1 - T, z1], { mv, fita:"topo" });
  pc(m, "Gaveta: frente e fundo", "branco", [bx + T, bx + cw - T, by, by + bh, z0, z0 + T], { mv, fita:"topo" });
  pc(m, "Gaveta: fundo", "branco6", [bx + T, bx + cw - T, by, by + 0.6, z0 + T, z1 - T], { mv });
  pc(m, "Corrediça", "ferro", [x0 + T, bx, by + 3, by + 7, z0, z1], { vis:1, mv });
  pc(m, "Corrediça", "ferro", [bx + cw, x0 + w - T, by + 3, by + 7, z0, z1], { vis:1, mv });
  fer(m, "corr" + sl, 1);
  return mv;
}
// porta de correr: anda dx no trilho (2 trilhos: z da porta de trás e da frente)
function correr(m, x0, w, y0, h, z, dx, o = {}){
  const mv = { tipo:"correr", dx }, mat = o.mat || "cor";
  pc(m, o.nome || "Porta de correr", mat, [x0, x0 + w, y0 + 0.15, y0 + h - 0.15, z, z + T], { mv, fita:"4", friso:o.friso });
  fer(m, "correr", 1);
  if (o.semPux) return mv;
  const hx = dx > 0 ? x0 + 2 : x0 + w - 3.2;
  pc(m, "Puxador", "pux", [hx, hx + 1.2, 80, 140, z + T, z + T + 1.6], { vis:1, mv });
  fer(m, "puxador", 1); return mv;
}
// porta de correr com quadro e palha indiana (rack)
function correrTela(m, x0, w, y0, h, z, dx, o = {}){
  const mv = { tipo:"correr", dx }, f = o.f || 5, mat = o.mat || "cor";
  const a = x0, b = x0 + w, c = y0 + 0.15, d = y0 + h - 0.15;
  pc(m, "Porta de correr tela: montante", mat, [a, a + f, c, d, z, z + T], { mv, fita:"4" });
  pc(m, "Porta de correr tela: montante", mat, [b - f, b, c, d, z, z + T], { mv, fita:"4", semChk:1 });
  pc(m, "Porta de correr tela: travessa", mat, [a + f, b - f, c, c + f, z, z + T], { mv, fita:"4", semChk:1 });
  pc(m, "Porta de correr tela: travessa", mat, [a + f, b - f, d - f, d, z, z + T], { mv, fita:"4", semChk:1 });
  pc(m, "Palha indiana", "tela", [a + f - 0.5, b - f + 0.5, c + f - 0.5, d - f + 0.5, z + 0.5, z + 0.8], { vis:1, mv });
  fer(m, "tela", Math.round((w - 2 * f) * (h - 2 * f) / 1e3) / 10); fer(m, "correr", 1); return mv;
}
// basculante: abre para cima (pistão); tombante: abre para baixo (articulador)
function basculante(m, x0, w, y0, h, z, o = {}){
  const tomb = !!o.tomb, mv = { tipo:"flap", hy:tomb ? y0 : y0 + h, z, ang:tomb ? 1 : -1 }, mat = o.mat || "cor";
  pc(m, o.nome || (tomb ? "Porta tombante" : "Porta basculante"), mat, [x0 + 0.15, x0 + w - 0.15, y0 + 0.15, y0 + h - 0.15, z, z + T], { mv, fita:"4" });
  if (!o.semPux){ const l = Math.min(30, w / 2), cx = x0 + w / 2, hy = tomb ? y0 + h - 4.5 : y0 + 3;
    pc(m, "Puxador", "pux", [cx - l / 2, cx + l / 2, hy, hy + 1.2, z + T, z + T + 1.6], { vis:1, mv }); fer(m, "puxador", 1); }
  if (tomb) fer(m, "tomb", 1); else { fer(m, "dobradica", 2); fer(m, "pistao", w > 70 ? 2 : 1); }
  return mv;
}
// objetos (fora do corte): caixa ou cilindro em coordenadas do ambiente, ou de um run
const obj = {
  box:(b, cor, o = {}) => OBJS.push({ k:"box", b, cor, ...o }),
  cil:(x, z, y0, h, r, cor, o = {}) => OBJS.push({ k:"cil", x, z, y0, h, r, cor, ...o }),
  esf:(x, y, z, r, cor, o = {}) => OBJS.push({ k:"esf", x, y, z, r, cor, ...o })
};
// decorações prontas
function cama(x0, z0, w, l, o = {}){
  const g = o.grupo || "obj", madeira = o.madeira || "#8a6544";
  obj.box([x0, x0 + w, 0, 28, z0, z0 + l], madeira, { grupo:g, solid:1, map:"madeira" });
  obj.box([x0 + 2, x0 + w - 2, 28, 50, z0 + 2, z0 + l - 2], "#f3f1ec", { grupo:g, map:"tecido" });
  obj.box([x0 + 1, x0 + w - 1, 50, 51.5, z0 + l * 0.38, z0 + l - 1], o.manta || "#8d9aa6", { grupo:g, map:"tecido" });
  const n = w > 110 ? 2 : 1, tw = (w - 12) / n;
  for (let i = 0; i < n; i++) obj.box([x0 + 5 + i * (tw + 2), x0 + 5 + i * (tw + 2) + tw - 2, 50, 62, z0 + 4, z0 + 38], "#fbfaf7", { grupo:g, map:"tecido" });
}
function planta(x, z, y, h = 40, r = 12, tag){
  obj.cil(x, z, y, h * 0.45, r * 0.8, "#b4673d", { r2:r, tag });
  for (let i = 0; i < 9; i++){ const a = i / 9 * 6.283, d = i % 3 ? r * 0.6 : r * 0.15;
    obj.esf(x + Math.cos(a) * d, y + h * 0.45 + r * 0.5 + (i % 3) * r * 0.4, z + Math.sin(a) * d, r * 0.55, i % 2 ? "#3f7a3a" : "#5c9a48", { sy:1.6, tag }); }
}

// ========== CONTAS ==========
const fmt = n => String(Math.round(n * 10) / 10).replace(".", ",");
const ESP = { branco:15, cor:15, cor2:15, branco6:6 };
const cut = p => p.corte || ext(p.b).map(v => Math.round(v * 10) / 10).sort((a, b) => b - a).slice(0, 2);
function linhas(mods){
  const map = new Map();
  for (const m of mods) for (const p of m.pecas){
    if (p.vis) continue;
    const [a, b] = cut(p), k = [p.mat, p.nome, a, b].join("|");
    if (!map.has(k)) map.set(k, { k, mat:p.mat, nome:p.nome, a, b, q:0, mods:new Set(), ajuste:p.ajuste });
    const l = map.get(k); l.q++; l.mods.add(m.cod);
  }
  return [...map.values()];
}
function chapas(pecas){
  const W = 273, H = 182, k = 0.6, sheets = [];
  for (const [a, b] of [...pecas].sort((p, q) => q[0] * q[1] - p[0] * p[1])){
    let best = null;
    for (const sh of sheets) for (const fr of sh.free) for (const [w, h] of [[a, b], [b, a]]) if (w <= fr.w && h <= fr.h){
      const s = Math.min(fr.w - w, fr.h - h); if (!best || s < best.s) best = { s, sh, fr, w, h }; }
    if (!best){ const sh = { free:[{ x:0, y:0, w:W, h:H }] }; sheets.push(sh); const [w, h] = a <= W && b <= H ? [a, b] : [b, a]; best = { sh, fr:sh.free[0], w, h }; }
    const { sh, fr, w, h } = best; sh.free.splice(sh.free.indexOf(fr), 1);
    const rw = fr.w - w - k, rh = fr.h - h - k;
    if (rw > rh){ if (rw > 0) sh.free.push({ w:rw, h:fr.h }); if (rh > 0) sh.free.push({ w, h:rh }); }
    else { if (rh > 0) sh.free.push({ w:fr.w, h:rh }); if (rw > 0) sh.free.push({ w:rw, h }); }
  }
  return sheets.length;
}

// ========== PÁGINA ==========
function iniciar(A){
  const MAT = { branco:{ n:"Branco TX 15 mm (por dentro)", hex:"#f1efe9" }, branco6:{ n:"Branco 6 mm (fundos)", hex:"#e7e4db" }, ...A.cores };
  for (const k in A.cores) A.cores[k].n15 = A.cores[k].n + " 15 mm";
  document.title = A.titulo + " · My Home Marcenaria";
  document.body.innerHTML = `<div class="app"><header><h1>${A.titulo}<small>${A.sub}</small></h1>
    <div class="tabs" role="group" aria-label="Vista" id="vistas">${Object.keys(A.vistas).map((v, i) => `<button type="button" data-v="${v}" aria-pressed="${i === 0}">${A.vistas[v][3] || v}</button>`).join("")}<button type="button" data-v="planta" aria-pressed="false">Planta</button></div></header>
    <main><div class="stage" id="stage"><canvas id="cv" aria-label="${A.titulo} em 3D"></canvas>
      <div class="topo"><div class="tools">
        <button type="button" id="t-abrir" aria-pressed="false">Abrir portas</button>
        <button type="button" id="t-paredes" aria-pressed="true">Paredes</button>
        <button type="button" id="t-objetos" aria-pressed="true">Objetos</button>
        <button type="button" id="t-codigos" aria-pressed="true">Códigos</button></div>
        <div class="cam"><label class="fov">Abertura <input type="range" id="fov" min="20" max="100" step="1" value="55"><output id="fov-v">55°</output></label></div></div>
      <div class="iso" id="iso" hidden><b id="iso-t"></b><button type="button" id="i-abr" aria-pressed="false">Abrir</button><button type="button" class="sair" id="i-sair">Voltar ao ambiente</button></div>
      <div class="legend">${Object.entries(A.cores).map(([k, c]) => `<span><i class="sw" style="background:${c.hex}"></i>${c.n}</span>`).join("")}<span><i class="sw" style="background:#f1efe9"></i>Branco por dentro</span><span><i class="sw" style="background:#111"></i>Puxador preto</span></div>
      <div class="hint">Clique numa porta ou gaveta para abrir · Botão direito move · Roda aproxima</div>
      <div class="semgl" id="semgl" hidden>O 3D não abriu neste navegador. A lista de módulos ao lado continua valendo.</div></div>
    <aside><div class="ptabs" role="tablist" id="ptabs">
      <button type="button" role="tab" data-p="mod" aria-selected="true">Módulos</button>
      <button type="button" role="tab" data-p="med" aria-selected="false">Medidas</button></div>
      <div class="pane" id="p-mod"></div><div class="pane" id="p-mat" hidden></div><div class="pane" id="p-med" hidden></div><div class="pane" id="p-con" hidden></div></aside></main></div>`;
  const $ = id => document.getElementById(id);
  const css = k => MAT[k] ? MAT[k].hex : "#999";

  // ---- painel: módulos ----
  function dimM(m){
    const b = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
    for (const p of m.pecas){ if (p.vis) continue; for (let i = 0; i < 6; i += 2){ b[i] = Math.min(b[i], p.b[i]); b[i + 1] = Math.max(b[i + 1], p.b[i + 1]); } }
    return `${fmt(b[1] - b[0])} × ${fmt(b[3] - b[2])} × ${fmt(b[5] - b[4])}`;
  }
  $("p-mod").innerHTML = `<section><div class="dims">${A.resumo.map(([v, t]) => `<div><b>${v}</b><span>${t}</span></div>`).join("")}</div></section>
    <section><p class="eyebrow">Ideia do ambiente</p><p>${A.ideia}</p></section>
    <section id="card-w"></section><section><p class="eyebrow">Módulos (L × A × P, cm)</p><div class="ml" id="ml"></div></section>`;
  let h = "", run = "";
  for (const m of MOD){ if (m.run !== run){ run = m.run; h += `<h3>${A.runs[run].nome}</h3>`; } h += `<button type="button" data-m="${m.cod}"><b>${m.cod}</b><span>${m.nome}</span><small>${dimM(m)}</small></button>`; }
  $("ml").innerHTML = h;
  let selecionar = () => {}, isolar = () => {}, irVista = () => {}, abrirMod = () => {}, aberto = () => false;
  $("ml").onclick = e => { const b = e.target.closest("button"); if (b) selecionar(MOD.find(m => m.cod === b.dataset.m), true); };
  function card(m){
    const w = $("card-w");
    if (!m){ w.innerHTML = `<div class="card empty">Clique num módulo no 3D ou na lista para ver as peças dele.</div>`; return; }
    const ls = linhas([m]).map(l => `<tr><td><i class="dot" style="background:${css(l.mat)}"></i>${l.nome}${l.ajuste ? "<small>cortar na obra</small>" : ""}</td><td class="n">${fmt(l.a)} × ${fmt(l.b)}</td><td class="n">${l.q}</td></tr>`).join("");
    const fs = Object.entries(m.ferr).map(([k, n]) => `${n} ${ferrNome(k).toLowerCase()}`).join(" · "), mov = m.pecas.some(p => p.mv);
    w.innerHTML = `<div class="card"><p class="pn">${m.cod} · ${m.nome}</p><p class="pd">${dimM(m)} cm · ${A.runs[m.run].nome}</p><p>${m.nota}</p>
      <div class="acts"><button type="button" class="pri" id="c-iso">Ver só este módulo</button>${mov ? `<button type="button" id="c-abr">${aberto(m) ? "Fechar" : "Abrir"}</button>` : ""}</div>
      ${ls ? `<div class="tbl"><table><thead><tr><th>Peça</th><th class="n">cm</th><th class="n">Qt</th></tr></thead><tbody>${ls}</tbody></table></div>` : ""}${fs ? `<p class="cap">Ferragem: ${fs}</p>` : ""}</div>`;
    $("c-iso").onclick = () => isolar(m);
    if (mov) $("c-abr").onclick = () => { abrirMod(m, !aberto(m)); card(m); };
  }
  card(null);
  // ---- materiais ----
  const TOT = { mat:{}, fita:{}, ferr:{} };
  for (const m of MOD){ for (const p of m.pecas){ if (p.vis) continue; (TOT.mat[p.mat] ||= []).push(cut(p)); if (p.fl && p.fl[1] > 0) TOT.fita[p.fl[0]] = (TOT.fita[p.fl[0]] || 0) + p.fl[1]; }
    for (const k in m.ferr) TOT.ferr[k] = Math.round(((TOT.ferr[k] || 0) + m.ferr[k]) * 10) / 10; }
  let hm = `<section><p class="eyebrow">Chapas 2750 × 1840 (estimativa)</p><div class="tbl"><table><thead><tr><th>Material</th><th class="n">m²</th><th class="n">Peças</th><th class="n">Chapas</th></tr></thead><tbody>`;
  for (const k of Object.keys(MAT)){ const ps = TOT.mat[k] || []; if (!ps.length) continue; const a = ps.reduce((s, [x, y]) => s + x * y, 0) / 1e4;
    hm += `<tr><td><i class="dot" style="background:${css(k)}"></i>${MAT[k].n15 || MAT[k].n}</td><td class="n">${fmt(a)}</td><td class="n">${ps.length}</td><td class="n">${chapas(ps)}</td></tr>`; }
  hm += `</tbody></table></div><p class="cap">Encaixe simples, só para ter ideia (o plano real sai no Aspire). Sem preço: falta o custo real das chapas.</p></section>`;
  hm += `<section><p class="eyebrow">Fita de borda 22 mm</p><div class="tbl"><table><tbody>${Object.entries(TOT.fita).map(([c, l]) => `<tr><td><i class="dot" style="background:${css(c)}"></i>${(MAT[c] || { n:c }).n.replace(/ \(.*\)/, "")}</td><td class="n">${Math.ceil(l * 1.1 / 100)} m</td></tr>`).join("")}</tbody></table></div><p class="cap">Com 10% de sobra.</p></section>`;
  hm += `<section><p class="eyebrow">Ferragens</p><div class="tbl"><table><tbody>${Object.entries(TOT.ferr).map(([k, n]) => `<tr><td>${ferrNome(k)}</td><td class="n">${n}</td></tr>`).join("")}</tbody></table></div></section>`;
  hm += `<section><p class="eyebrow">Lista de corte (cm)</p><button type="button" class="copy" id="b-copy">Copiar lista</button><pre id="txt"></pre></section>`;
  $("p-mat").innerHTML = hm;
  let t = "";
  for (const k of Object.keys(MAT)){ const ls = linhas(MOD).filter(l => l.mat === k).sort((x, y) => y.a - x.a || y.b - x.b); if (!ls.length) continue;
    t += `${(MAT[k].n15 || MAT[k].n).toUpperCase()}\n`; for (const l of ls) t += `${fmt(l.a)} x ${fmt(l.b)}  ${l.q}  ${l.nome} (${[...l.mods].join(" ")})${l.ajuste ? " *cortar na obra" : ""}\n`; t += "\n"; }
  $("txt").textContent = t.trim();
  $("b-copy").onclick = async e => { try { await navigator.clipboard.writeText($("txt").textContent); e.target.textContent = "Lista copiada"; } catch { e.target.textContent = "Selecione e use Ctrl+C"; } };
  // ---- medidas e conferir ----
  $("p-med").innerHTML = `<section><p class="eyebrow">O que veio no PDF (mm)</p><div class="tbl"><table><tbody>${A.medidas.map(([v, o]) => `<tr><td class="c">${v}</td><td>${o}</td></tr>`).join("")}</tbody></table></div></section>
    <section><p class="eyebrow">Padrões usados</p><ul class="notes">${A.padroes.map(([b, x]) => `<li class="ok"><b>${b}</b>${x}</li>`).join("")}</ul></section>`;
  $("p-con").innerHTML = `<section><p class="cap">O que o PDF não diz e eu precisei decidir. Tudo aqui é proposta até o Yan confirmar.</p><ul class="notes" id="cl">${A.conferir.map((c, i) => `<li${c.ok ? ' class="ok"' : ""}><b>${c.t}</b>${c.x}${c.ver ? `<button type="button" data-i="${i}">Ver no 3D</button>` : ""}</li>`).join("")}</ul></section>`;
  $("cl").onclick = e => { const b = e.target.closest("button"); if (!b) return; const v = A.conferir[+b.dataset.i].ver, m = MOD.find(x => x.cod === v); if (m) selecionar(m, true); else irVista(v); };
  $("ptabs").onclick = e => { const b = e.target.closest("button"); if (!b) return; for (const x of $("ptabs").children) x.setAttribute("aria-selected", x === b); for (const k of ["mod","mat","med","con"]) $("p-" + k).hidden = k !== b.dataset.p; };

  // ---- conferência automática (no console: checar()) ----
  const R = A.runs;
  function mundo(m, b){
    const r = R[m.run], c = Math.round(Math.cos(r.ry)), s = Math.round(Math.sin(r.ry)), o = [];
    for (const x of [b[0], b[1]]) for (const z of [b[4], b[5]]){ const lx = x + m.x0; o.push([r.x + lx * c + z * s, r.z - lx * s + z * c]); }
    const xs = o.map(p => p[0]), zs = o.map(p => p[1]);
    return [Math.min(...xs), Math.max(...xs), b[2], b[3], Math.min(...zs), Math.max(...zs)];
  }
  const cruza = (a, b, e = 0.05) => a[0] < b[1] - e && b[0] < a[1] - e && a[2] < b[3] - e && b[2] < a[3] - e && a[4] < b[5] - e && b[4] < a[5] - e;
  window.checar = () => {
    const ps = []; for (const m of MOD) for (const p of m.pecas) if (!p.vis && !p.rz) ps.push({ m, p, w:mundo(m, p.b) });
    const sob = [];
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++){
      const a = ps[i], b = ps[j]; if (a.p.mv && a.p.mv === b.p.mv) continue;
      if (cruza(a.w, b.w)) sob.push(`${a.m.cod} ${a.p.nome} x ${b.m.cod} ${b.p.nome}`); }
    const solidos = OBJS.filter(o => o.solid && o.k === "box").map(o => o.b), port = [];
    for (const { m, p } of ps){ const mv = p.mv; if (!mv || mv.tipo !== "porta" || p.semChk || !/^Porta/.test(p.nome)) continue;
      const w = p.sw ?? p.b[1] - p.b[0], f = mv.dir < 0 ? [mv.hx, mv.hx + T, p.b[2], p.b[3], mv.z + 0.5, mv.z + w] : [mv.hx - T, mv.hx, p.b[2], p.b[3], mv.z + 0.5, mv.z + w], fw = mundo(m, f);
      const fora = fw[0] < -0.1 || fw[1] > A.W + (A.folgaX || 0) + 0.1 || fw[4] < -0.1 || fw[5] > A.D + 0.1;
      const bate = ps.filter(q => q.m !== m && cruza(fw, q.w)).map(q => q.m.cod + " " + q.p.nome).concat(solidos.filter(s => cruza(fw, s)).map(() => "objeto"));
      if (fora || bate.length) port.push(`${m.cod} ${p.nome}: ${fora ? "passa da parede " : ""}${bate.slice(0, 3).join(", ")}`); }
    return { sobrepostas:sob, portas:port };
  };

  // ========== 3D ==========
  const glOk = (() => { try { return !!(window.THREE && document.createElement("canvas").getContext("webgl")); } catch { return false; } })();
  if (!glOk){ $("semgl").hidden = false; return; }
  const cv = $("cv"), stage = $("stage");
  const renderer = new THREE.WebGLRenderer({ canvas:cv, antialias:true, preserveDrawingBuffer:true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(); scene.background = new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue("--stage").trim() || "#dfe2dd");
  const camera = new THREE.PerspectiveCamera(55, 1, 3, 3000);
  const controls = new THREE.OrbitControls(camera, cv); controls.enableDamping = true; controls.dampingFactor = 0.12; controls.maxDistance = 1500;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9a9f98, 0.62));
  const sun = new THREE.DirectionalLight(0xffffff, 0.5); sun.position.set(A.W * 0.7, 420, A.D + 300); scene.add(sun);
  const f1 = new THREE.DirectionalLight(0xffffff, 0.26); f1.position.set(-250, 220, 120); scene.add(f1);
  const f2 = new THREE.DirectionalLight(0xffffff, 0.2); f2.position.set(A.W + 300, 160, 200); scene.add(f2);
  if (A.luzFrente){ const f3 = new THREE.DirectionalLight(0xffffff, A.luzFrente); f3.position.set(A.W * 0.4, 300, -300); scene.add(f3); }
  let dirty = true;
  const rnd = (a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(7);
  function tex(w, h, draw){ const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; }
  const ruido = (amp, n = 2600) => tex(256, 256, (ctx, w, h) => { ctx.fillStyle = "#f3f3f3"; ctx.fillRect(0, 0, w, h); for (let i = 0; i < n; i++){ const v = 243 + (rnd() - 0.5) * amp * 2 | 0; ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); } });
  const madeiraTex = (frisos = 0) => tex(256, 512, (ctx, W, H) => { ctx.fillStyle = "#f4f4f4"; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 150; i++){ const x = rnd() * W, a = 0.06 + rnd() * 0.16, f = 30 + rnd() * 40, amp = 1.5 + rnd() * 4; ctx.strokeStyle = `rgba(60,35,15,${a})`; ctx.lineWidth = 0.6 + rnd() * 2.6;
      ctx.beginPath(); ctx.moveTo(x, 0); for (let y = 0; y <= H; y += 12) ctx.lineTo(x + Math.sin(y / f + i) * amp, y); ctx.stroke(); }
    for (let i = 1; i < frisos; i++){ const x = i * W / frisos; ctx.fillStyle = "rgba(40,25,10,0.8)"; ctx.fillRect(x - 2, 0, 4, H); } });
  const tTela = tex(128, 128, (ctx, w, h) => { ctx.fillStyle = "#4a3a28"; ctx.fillRect(0, 0, w, h); ctx.lineCap = "round";
    for (const [ang, cor] of [[0, "#e3cfa4"], [Math.PI / 2, "#dcc597"], [Math.PI / 4, "#d2b98a"], [-Math.PI / 4, "#d6be90"]]){
      ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(ang); ctx.strokeStyle = cor; ctx.lineWidth = ang % (Math.PI / 2) ? 5 : 7;
      for (let i = -4; i <= 4; i++){ ctx.beginPath(); ctx.moveTo(-w, i * 32); ctx.lineTo(w, i * 32); ctx.stroke(); } ctx.restore(); } });
  const tMDF = ruido(9), tMad = madeiraTex(), tTec = ruido(40, 9000), tFriso = madeiraTex(A.frisos || 8);
  const std = (c, r = 0.7, mt = 0, map) => { const m = new THREE.MeshStandardMaterial({ color:c, roughness:r, metalness:mt, map:map || null }); m.polygonOffset = true; m.polygonOffsetFactor = 1; m.polygonOffsetUnits = 1; return m; };
  const M3 = { branco:std(0xf1efe9, 0.7, 0, tMDF), branco6:std(0xe7e4db, 0.8, 0, tMDF), pux:std(0x111213, 0.4, 0.35), ferro:std(0xa3a9ab, 0.4, 0.4), tela:std(0xffffff, 0.8, 0, tTela), espelho:std(0xbfd0d6, 0.12, 0.15) };
  if (A.puxCor) M3.pux = std(new THREE.Color(A.puxCor), 0.35, 0.3);
  for (const k in A.cores){ const c = A.cores[k]; M3[k] = std(new THREE.Color(c.hex), c.madeira ? 0.55 : 0.6, 0, c.madeira ? tMad : tMDF); }
  if (A.cores.cor2 && A.cores.cor2.frisos) M3.cor2f = std(new THREE.Color(A.cores.cor2.hex), 0.55, 0, tFriso);
  const edge = new THREE.LineBasicMaterial({ color:0x15181a, transparent:true, opacity:0.45 });
  const objMat = new Map(), maps = { madeira:tMad, tecido:tTec, mdf:tMDF, friso:tFriso };
  const omat = o => { const k = [o.cor, o.map, o.rough, o.metal, o.op, o.emit].join("|"); if (!objMat.has(k)){ const m = std(new THREE.Color(o.cor), o.rough ?? 0.75, o.metal ?? 0, maps[o.map]);
    if (o.op){ m.transparent = true; m.opacity = o.op; } if (o.emit){ m.emissive = new THREE.Color(o.emit); m.emissiveIntensity = 0.9; } objMat.set(k, m); } return objMat.get(k); };

  // ---- sala: piso e paredes (single-sided, viradas para dentro) ----
  const walls = new THREE.Group(), objs = new THREE.Group(); scene.add(walls, objs);
  const W = A.W, D = A.D, H = A.H;
  { const piso = tex(256, 256, (ctx, w, h) => { ctx.fillStyle = A.piso || "#d8d6cf"; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++){ ctx.fillStyle = `rgba(120,120,110,${0.03 + rnd() * 0.05})`; ctx.beginPath(); ctx.ellipse(rnd() * w, rnd() * h, 6 + rnd() * 26, 2 + rnd() * 8, rnd() * 3, 0, 7); ctx.fill(); } ctx.strokeStyle = "rgba(90,90,85,.45)"; ctx.lineWidth = 3; ctx.strokeRect(0, 0, w, h); });
    const pl = A.pisoLado || 60; piso.repeat.set((W + (A.folgaX || 0)) / pl, D / pl);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(W + (A.folgaX || 0), D), new THREE.MeshStandardMaterial({ map:piso, roughness:0.55 })); f.rotation.x = -Math.PI / 2; f.position.set((W + (A.folgaX || 0)) / 2, 0, D / 2); walls.add(f); }
  function parede(p0, p1, h, furos, cor, mapa){
    const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(len, 0); s.lineTo(len, h); s.lineTo(0, h); s.lineTo(0, 0);
    for (const [u0, u1, v0, v1] of furos || []){ const q = new THREE.Path(); q.moveTo(u0, v0); q.lineTo(u0, v1); q.lineTo(u1, v1); q.lineTo(u1, v0); q.lineTo(u0, v0); s.holes.push(q); }
    const g = new THREE.ShapeGeometry(s), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 60, uv.getY(i) / 60);
    const m = new THREE.Mesh(g, std(new THREE.Color(cor || A.parede || "#e9e7e1"), 0.92, 0, mapa === "azulejo" ? tAzul : tReboco));
    m.position.set(p0[0], 0, p0[1]); m.rotation.y = -Math.atan2(p1[1] - p0[1], p1[0] - p0[0]); walls.add(m); return m;
  }
  const tReboco = ruido(14, 4000), tAzul = tex(256, 256, (ctx, w, h) => { ctx.fillStyle = "#f4f4f4"; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = "rgba(120,120,115,.5)"; ctx.lineWidth = 3; ctx.strokeRect(0, 0, w, h); });
  const F = A.furos || {}, conv = (lst, f) => (lst || []).map(f);
  const PW = A.paredes || {};
  if (!PW.semFundo) parede([0, 0], [W, 0], H, conv(F.fundo, ([a, b, c, d]) => [a, b, c, d]), PW.fundo, A.mapa);
  if (!PW.semDir) parede([W, 0], [W, D], H, conv(F.dir, ([a, b, c, d]) => [a, b, c, d]), PW.dir, A.mapa);
  if (!PW.semFrente) parede([W, D], [0, D], H, conv(F.frente, ([a, b, c, d]) => [W - b, W - a, c, d]), PW.frente, A.mapa);
  if (!PW.semEsq) parede([0, D], [0, 0], H, conv(F.esq, ([a, b, c, d]) => [D - b, D - a, c, d]), PW.esq, A.mapa);
  for (const e of A.extraParedes || []) parede(e.p0, e.p1, e.h ?? H, e.furos, e.cor, A.mapa);

  // ---- objetos ----
  for (const o of OBJS){
    let me;
    if (o.k === "box"){ const b = o.b; me = new THREE.Mesh(new THREE.BoxGeometry(b[1] - b[0], b[3] - b[2], b[5] - b[4]), omat(o)); me.position.set((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, (b[4] + b[5]) / 2); if (o.borda) me.add(new THREE.LineSegments(new THREE.EdgesGeometry(me.geometry), edge)); }
    else if (o.k === "cil"){ me = new THREE.Mesh(new THREE.CylinderGeometry(o.r2 ?? o.r, o.r, o.h, 28), omat(o)); me.position.set(o.x, o.y0 + o.h / 2, o.z); if (o.rx) me.rotation.x = o.rx; if (o.rz) me.rotation.z = o.rz; }
    else { me = new THREE.Mesh(new THREE.SphereGeometry(o.r, 18, 12), omat(o)); me.position.set(o.x, o.y, o.z); me.scale.y = o.sy || 1; }
    me.userData.tag = o.tag; (o.grupo === "parede" ? walls : objs).add(me);
  }

  // ---- módulos ----
  const pick = [], grupos = new Map(), labels = [], pivots = [];
  const rg = {}; for (const k in R){ const g = new THREE.Group(); g.position.set(R[k].x, 0, R[k].z); g.rotation.y = R[k].ry; scene.add(g); rg[k] = g; }
  function rotulo(txt){ const c = document.createElement("canvas"); c.width = 128; c.height = 64; const g = c.getContext("2d");
    g.fillStyle = "#f4d800"; g.beginPath(); g.roundRect ? g.roundRect(4, 4, 120, 56, 18) : g.rect(4, 4, 120, 56); g.fill(); g.fillStyle = "#1f2421"; g.font = '700 40px "Barlow Condensed","Arial Narrow",sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 64, 34);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map:new THREE.CanvasTexture(c), depthTest:false, transparent:true, sizeAttenuation:false })); s.scale.set(0.05, 0.025, 1); s.renderOrder = 10; return s; }
  for (const m of MOD){
    const g = new THREE.Group(); g.position.x = m.x0; rg[m.run].add(g); grupos.set(m, g); m.mvs = [];
    const piv = new Map(), bb = [1e9, -1e9, 1e9, -1e9, 1e9, -1e9];
    for (const p of m.pecas){
      const b = p.b, [dx, dy, dz] = ext(b);
      let geo = p.cil === "x" ? new THREE.CylinderGeometry(1.2, 1.2, dx, 16).rotateZ(Math.PI / 2) : new THREE.BoxGeometry(dx, dy, dz);
      if (p.mat === "tela"){ const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * dx / 4, uv.getY(i) * dy / 4); }
      if (p.friso && A.frisoPasso){ const uv = geo.attributes.uv, sx = dx / (A.frisoPasso * (A.frisos || 8)), sy = dy / 280;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sy); }
      const mat = p.friso && M3.cor2f ? M3.cor2f : M3[p.mat] || M3.ferro, me = new THREE.Mesh(geo, mat);
      if ((!p.vis || p.borda) && !p.cil) me.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edge));
      let parent = g, cx = (b[0] + b[1]) / 2, cy = (b[2] + b[3]) / 2, cz = (b[4] + b[5]) / 2;
      if (p.mv){
        if (!piv.has(p.mv)){ const o = new THREE.Group(), mv = p.mv; const [ox, oy, oz] = mv.tipo === "porta" ? [mv.hx, 0, mv.z] : mv.tipo === "flap" ? [0, mv.hy, mv.z] : [0, 0, 0];
          o.position.set(ox, oy, oz); g.add(o); mv.o = o; mv.a = 0; mv.at = 0; mv.org = [ox, oy, oz]; piv.set(p.mv, o); m.mvs.push(mv); pivots.push(mv); }
        parent = piv.get(p.mv); const [ox, oy, oz] = p.mv.org; cx -= ox; cy -= oy; cz -= oz;
      }
      me.position.set(cx, cy, cz); if (p.rz) me.rotation.z = p.rz; if (p.rx) me.rotation.x = p.rx; me.userData = { m, mv:p.mv }; parent.add(me); pick.push(me);
      if (!p.vis) for (let i = 0; i < 6; i += 2){ bb[i] = Math.min(bb[i], b[i]); bb[i + 1] = Math.max(bb[i + 1], b[i + 1]); }
    }
    const l = rotulo(m.cod); l.position.set((bb[0] + bb[1]) / 2, m.lblY ?? (bb[2] + bb[3]) / 2, bb[5] + 3); g.add(l); labels.push(l);
  }
  abrirMod = (m, on) => { for (const mv of m.mvs) mv.at = on ? 1 : 0; dirty = true; };
  aberto = m => m.mvs.some(mv => mv.at);
  function aplicar(mv){ const a = mv.a;
    if (mv.tipo === "porta") mv.o.rotation.y = mv.dir * a * Math.PI * 0.5;
    else if (mv.tipo === "flap") mv.o.rotation.x = mv.ang * a * Math.PI * (mv.max ?? (mv.ang > 0 ? 0.3 : 0.55));
    else if (mv.tipo === "correr") mv.o.position.x = a * mv.dx;
    else mv.o.position.z = mv.org[2] + a * mv.dz; }

  // ---- câmera e vistas ----
  const VIST = { ...A.vistas, planta:[[(W + (A.folgaX || 0)) / 2, Math.max(W, D) * 1.9 + 200, D / 2 + 1], [(W + (A.folgaX || 0)) / 2, 0, D / 2], 40] };
  let anim = null; window.VISTAS = VIST; window.CODS = MOD.map(m => m.cod);
  irVista = v => { const [p, t, f] = VIST[v]; anim = { p0:camera.position.clone(), t0:controls.target.clone(), f0:camera.fov, p:new THREE.Vector3(...p), t:new THREE.Vector3(...t), f, k:0 };
    for (const b of $("vistas").children) b.setAttribute("aria-pressed", b.dataset.v === v); };
  $("vistas").onclick = e => { const b = e.target.closest("button"); if (b) irVista(b.dataset.v); };
  { const [p, t, f] = VIST[Object.keys(A.vistas)[0]]; camera.position.set(...p); controls.target.set(...t); camera.fov = f; $("fov").value = f; $("fov-v").textContent = f + "°"; }
  $("fov").oninput = e => { camera.fov = +e.target.value; $("fov-v").textContent = e.target.value + "°"; camera.updateProjectionMatrix(); dirty = true; };
  const tog = (id, fn) => $(id).onclick = e => { const on = e.currentTarget.getAttribute("aria-pressed") !== "true"; e.currentTarget.setAttribute("aria-pressed", on); fn(on); dirty = true; };
  tog("t-abrir", on => { for (const mv of pivots) mv.at = on ? 1 : 0; });
  tog("t-paredes", on => { walls.visible = on; });
  tog("t-objetos", on => { objs.visible = on; });
  tog("t-codigos", on => { for (const l of labels) l.visible = on; });

  // ---- clique: porta abre, módulo seleciona ----
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null, iso = null;
  cv.addEventListener("pointerdown", e => { down = [e.clientX, e.clientY]; });
  cv.addEventListener("pointerup", e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
    const r = cv.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(pick.filter(o => { let p = o; while (p){ if (!p.visible) return false; p = p.parent; } return true; }), false)[0];
    if (!hit) return; const { m, mv } = hit.object.userData;
    if (mv){ mv.at = mv.at ? 0 : 1; dirty = true; } selecionar(m, false);
  });
  let sel = null;
  selecionar = (m, voar) => { sel = m; card(m); for (const b of $("ml").children) if (b.dataset) b.classList.toggle("on", b.dataset.m === m.cod);
    if (voar){ const g = grupos.get(m), box = new THREE.Box3().setFromObject(g), c = box.getCenter(new THREE.Vector3()), r = R[m.run], n = new THREE.Vector3(Math.sin(r.ry), 0, Math.cos(r.ry));
      const s = box.getSize(new THREE.Vector3()), d = Math.max(s.x, s.y, s.z) * 1.4 + 90;
      anim = { p0:camera.position.clone(), t0:controls.target.clone(), f0:camera.fov, p:c.clone().add(n.multiplyScalar(d)).add(new THREE.Vector3(0, 25, 0)), t:c, f:camera.fov, k:0 }; } };
  isolar = m => { iso = m; for (const [k, g] of grupos) g.visible = k === m; walls.visible = objs.visible = false; for (const l of labels) l.visible = false;
    $("iso").hidden = false; $("iso-t").textContent = m.cod + " · " + m.nome; selecionar(m, true); dirty = true; };
  $("i-sair").onclick = () => { iso = null; for (const g of grupos.values()) g.visible = true; walls.visible = $("t-paredes").getAttribute("aria-pressed") === "true"; objs.visible = $("t-objetos").getAttribute("aria-pressed") === "true";
    for (const l of labels) l.visible = $("t-codigos").getAttribute("aria-pressed") === "true"; $("iso").hidden = true; dirty = true; };
  $("i-abr").onclick = () => { if (iso){ abrirMod(iso, !aberto(iso)); $("i-abr").setAttribute("aria-pressed", aberto(iso)); } };

  // ---- foto limpa (sem códigos) para o PDF: foto(pos, alvo, abertura, w, h, {abrir:["C1"]}) ----
  window.foto = async (p, t, f, w = 2400, h = 1600, o = {}) => {
    const vis = labels.map(l => l.visible); labels.forEach(l => l.visible = false);
    for (const mv of pivots){ mv.a = (o.abrir || []).includes(MOD.find(m => m.mvs.includes(mv)).cod) ? 1 : 0; aplicar(mv); }
    const troca = [];                                    // o.transp: códigos de módulos que ficam de vidro na foto (para ver o que está atrás)
    for (const [mm, g] of grupos) if ((o.transp || []).includes(mm.cod)) g.traverse(ob => { if (!ob.material) return;
      const mt = ob.material.clone(); mt.transparent = true; mt.opacity = ob.isLine ? 0.25 : (o.op ?? 0.16); mt.depthWrite = false; troca.push([ob, ob.material]); ob.material = mt; });
    const some = []; objs.traverse(ob => { if (ob.userData.tag && (o.transp || []).includes(ob.userData.tag) && ob.visible){ ob.visible = false; some.push(ob); } });
    const cam = camera.clone(); cam.position.set(...p); cam.fov = f; cam.aspect = w / h; cam.lookAt(...t); cam.updateProjectionMatrix();
    renderer.setPixelRatio(1); renderer.setSize(w, h, false); renderer.render(scene, cam);
    for (const [ob, mt] of troca){ ob.material.dispose(); ob.material = mt; } for (const ob of some) ob.visible = true;
    const blob = await new Promise(r => cv.toBlob(r, "image/jpeg", 0.92));
    labels.forEach((l, i) => l.visible = vis[i]); for (const mv of pivots){ mv.a = mv.at; aplicar(mv); }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); resize(); return blob;
  };

  function resize(){ const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / Math.max(h, 1); camera.updateProjectionMatrix(); dirty = true; }
  new ResizeObserver(resize).observe(stage); resize();
  controls.addEventListener("change", () => dirty = true);
  (function loop(){
    requestAnimationFrame(loop);
    if (anim){ anim.k = Math.min(1, anim.k + 0.06); const e = 1 - Math.pow(1 - anim.k, 3);
      camera.position.lerpVectors(anim.p0, anim.p, e); controls.target.lerpVectors(anim.t0, anim.t, e); camera.fov = anim.f0 + (anim.f - anim.f0) * e; camera.updateProjectionMatrix();
      $("fov").value = Math.round(camera.fov); $("fov-v").textContent = Math.round(camera.fov) + "°"; if (anim.k >= 1) anim = null; dirty = true; }
    for (const mv of pivots) if (Math.abs(mv.a - mv.at) > 0.001){ mv.a += (mv.at - mv.a) * 0.18; if (Math.abs(mv.a - mv.at) < 0.003) mv.a = mv.at; aplicar(mv); dirty = true; }
    controls.update(); if (dirty){ renderer.render(scene, camera); dirty = false; }
  })();
}
