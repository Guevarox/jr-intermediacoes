// JR Intermediações v54
// Cloudflare Worker + D1 (binding: DB). Administrador principal: variável USER (padrão admin) e secret PASSWORD

const VERSION = 'v54';

const SIGN = '<footer class="sign">JR Intermediações ' + VERSION + '</footer>';

const PERMS = [
  ['p_cambio', 'Fazer lançamentos'],
  ['p_excluir', 'Excluir lançamentos'],
  ['p_ver_todos', 'Ver os lançamentos de todos os funcionários'],
  ['admin', 'Administrador (cadastra funcionários e permissões)'],
];

const CSS = `
:root{--bg:#0d1117;--card:#161b22;--line:#2a313c;--text:#e6edf3;--muted:#8b949e;--accent:#32bcad;--accent2:#1f8f84;--danger:#e5534b}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;font-size:16px}
header{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;background:var(--card);border-bottom:1px solid var(--line);position:sticky;top:0;z-index:5}
header h1{margin:0;font-size:20px;line-height:1.15}
header .tag{margin-top:2px;font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:#d9b25f}header h1 span{color:var(--accent)}
header small{color:var(--muted);margin-left:6px;font-size:12px}
header .who{color:var(--muted);font-size:13px;text-align:right}
header a{color:var(--accent);text-decoration:none}
nav{display:flex;gap:6px;overflow-x:auto;padding:10px 16px;background:var(--bg);border-bottom:1px solid var(--line)}
nav button{flex:0 0 auto;background:var(--card);color:var(--text);border:1px solid var(--line);border-radius:20px;padding:8px 14px;font-size:14px;cursor:pointer}
nav button.on{background:var(--accent);border-color:var(--accent);color:#04201d;font-weight:600}
main{max-width:1000px;margin:0 auto;padding:16px}
section{display:none}section.on{display:block}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:14px;margin-bottom:12px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:12px}
#resumo,#h-resumo{grid-template-columns:repeat(2,1fr)}
@media(min-width:700px){#resumo{grid-template-columns:repeat(4,1fr)}#h-resumo{grid-template-columns:repeat(5,1fr)}}
#h-resumo:not(.adm) .stat:first-child,#resumo.adm .stat:last-child{grid-column:1/-1}
@media(min-width:700px){#h-resumo .stat:first-child,#resumo.adm .stat:last-child{grid-column:auto}#resumo.adm{grid-template-columns:repeat(5,1fr)}#h-resumo.adm{grid-template-columns:repeat(3,1fr)}}
.stat.tm{border-color:#5a4416;background:#1d170b}.stat.tm b{color:#ffd98a}
.stat{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px}
.stat b{display:block;font-size:20px;margin-top:4px}.stat span{display:block;color:var(--muted);font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.stat b{white-space:nowrap;font-variant-numeric:tabular-nums}
.stat{min-width:0}@media(max-width:380px){.stat b{font-size:16px}.stat{padding:10px}}
.tbl tr.lk{cursor:pointer}.tbl tr.lk:hover td{background:rgba(255,255,255,.03)}
#c-cli,#e-obs,#f-nome,#r-obs{text-transform:uppercase}#c-cli::placeholder,#e-obs::placeholder,#f-nome::placeholder{text-transform:none}
.cot{position:relative;z-index:2;display:flex;align-items:center;justify-content:center;gap:16px;height:26px;padding:0 12px;background:rgba(7,11,16,.6);border-bottom:1px solid rgba(255,255,255,.05);color:#8a9aa3;font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden}
.cot .q{display:inline-flex;align-items:baseline;gap:6px}
.cot .lb{color:#6f8089;font-size:11px;letter-spacing:.06em;text-transform:uppercase}.cot .lb small{text-transform:none;letter-spacing:0;color:#b8995a}
.cot .r{display:inline-flex;align-items:baseline;gap:5px}.cot b{color:#cfd8dc;font-weight:600;font-size:12.5px;min-width:6.6ch;text-align:right}
.cot .up,.cot .dn{font-size:11px;min-width:5ch}.cot .up{color:#5fbf8a}.cot .dn{color:#d97a72}
.cot .q+.q{padding-left:16px;border-left:1px solid rgba(255,255,255,.08)}.cot .hr{color:#5d6b72;font-size:11px;min-width:7ch}
@media(max-width:420px){.cot{gap:10px}.cot .q+.q{padding-left:10px}.cot .hr{display:none}.cot .lb{font-size:10px}}
.bq{display:flex;gap:8px}.bq input{flex:1;min-width:0;font-size:16px}
mark{background:#5a4416;color:#ffe3a0;border-radius:3px;padding:0 1px}
.ver{background:transparent;border:1px solid var(--line);color:var(--accent);border-radius:8px;padding:4px 10px;font-size:13px;cursor:pointer;white-space:nowrap}
label{display:block;font-size:13px;color:var(--muted);margin:10px 0 4px}
label.ck{display:flex;align-items:center;gap:10px;color:var(--text);font-size:15px;margin:10px 0}
label.ck input{width:20px;height:20px}
input,select{width:100%;padding:12px;border-radius:10px;border:1px solid var(--line);background:#0b0f14;color:var(--text);font-size:16px}
.btn{width:100%;margin-top:14px;padding:13px;border:0;border-radius:10px;background:var(--accent);color:#04201d;font-weight:700;font-size:16px;cursor:pointer}
.btn.sm{width:auto;margin:0;padding:8px 12px;font-size:14px}
.btn.ghost{background:transparent;border:1px solid var(--line);color:var(--text)}
.del,.edit{background:transparent;border:1px solid var(--line);border-radius:8px;padding:6px 10px;cursor:pointer;font-size:13px}
.del{color:var(--danger)}.edit{color:var(--accent)}
.as{color:#e3b341}
.banner{background:#2d1f10;color:#e3b341;text-align:center;padding:10px 16px;font-size:14px}
.banner a{color:#fff;font-weight:700;margin-left:8px}
.total{margin-top:12px;padding:14px;border-radius:10px;background:#0b2a27;border:1px solid var(--accent2);font-size:22px;font-weight:700;text-align:center}
.total small{display:block;font-size:12px;color:var(--muted);font-weight:400}
.row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 0;border-bottom:1px solid var(--line)}
.row:last-child{border-bottom:0}
.row .t{font-weight:600}.row .s{color:var(--muted);font-size:13px;margin-top:2px}
.acts{display:flex;gap:6px;flex-shrink:0}
.pos{color:var(--accent);font-weight:700}.neg{color:var(--danger);font-weight:700}
.tag{font-size:11px;padding:2px 7px;border-radius:10px;margin-right:6px}
.tag.c{background:#0b2a27;color:var(--accent)}.tag.e{background:#2d1f10;color:#e3b341}
.inline{display:flex;gap:8px}.inline input{flex:1}
.grid.t3{grid-template-columns:1fr 1fr auto;gap:8px}.t3 .stat{padding:10px;min-width:0}.t3 b{font-size:14px;white-space:nowrap}
.tw{overflow-x:auto;margin:0 -4px}
.tbl{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}
.tbl th{text-align:left;color:var(--muted);font-weight:600;font-size:12px;padding:8px 6px;border-bottom:1px solid var(--line);white-space:nowrap}
.tbl td{padding:10px 6px;border-bottom:1px solid var(--line);white-space:nowrap}
.tbl .n{text-align:right}.tbl td.nm{white-space:normal;min-width:84px;overflow-wrap:normal}
.tbl.cp{font-size:12.5px}.tbl.cp td,.tbl.cp th{padding-left:3px;padding-right:3px}.tbl.cp td.nm{min-width:70px}.tbl.cp .x button{padding:2px 6px}.tbl .x button{padding:3px 7px}
.tbl tfoot td{font-weight:700;border-bottom:0;border-top:2px solid var(--line)}
.tbl .x{width:1%;text-align:right}
.tbl .sm{display:block;color:var(--muted);font-size:12px;font-weight:400}
.tbl .ent{color:#e3b341}.tbl .pos,.tbl .neg{font-weight:700}.tbl .x button{padding:4px 8px}
.cf label{margin:0 0 4px;font-size:12px}
.cf input,.cf select{padding:10px;font-size:15px}
.cf-top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px}
.cf-dt{color:var(--muted);font-size:12px;font-variant-numeric:tabular-nums}
#c-func-box{margin-bottom:10px}
.cf-row{display:grid;grid-template-columns:1.6fr 1fr 1fr;gap:8px}
.cf-row.c4{grid-template-columns:1fr 1fr}.cf-row.c4.sai{grid-template-columns:1.6fr 1fr}@media(min-width:700px){.cf-row.c4{grid-template-columns:1.4fr 1.4fr 1fr 1fr}.cf-row.c4.sai{grid-template-columns:1.6fr 1fr}}
.tbl .ch{color:#9fd3cb;word-break:break-all;font-variant-numeric:normal}.cf-row>div{min-width:0}
.cf-bot{display:flex;gap:10px;align-items:center;margin-top:12px}
.cf-tot{flex:1;min-width:0;font-size:20px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--accent)}
.cf-tot small{display:block;font-size:11px;font-weight:400;color:var(--muted)}
.cf-bot .btn{width:auto;margin:0;padding:12px 18px;white-space:nowrap}
.seg{display:inline-flex;border:1px solid var(--line);border-radius:20px;overflow:hidden}
.seg button{background:transparent;border:0;color:var(--muted);padding:6px 14px;font-size:13px;cursor:pointer}
.seg button.on{background:var(--accent);color:#04201d;font-weight:700}.seg button.on.sai{background:#e3b341;color:#2d1f10}
.cf-row.sai{grid-template-columns:1.6fr 1fr}.cf-tot.sai{color:#e3b341}
.tbl .brl{color:#8fb8ff}
.disp{margin:0 0 10px;padding:10px 14px;border-radius:10px;background:#0e1b2e;border:1px solid #23406b;color:#b9d2ff;font-size:14px}.disp b{color:#fff;font-size:16px;margin-left:4px;font-variant-numeric:tabular-nums}
.stat.rd{border-color:#23406b;background:#0e1b2e}.stat.rd b{color:#cfe0ff}
.tbl .pend{color:#e3b341;font-style:italic}.tbl .rec{color:var(--danger)}.tbl tr.dim td{opacity:.75}
.aprov{border-color:#5a4416}.aprov .row .acts .ok{color:var(--accent)}
.per{display:grid;grid-template-columns:auto 1fr auto 1fr;gap:8px;align-items:center;margin:10px 0 0}
.per label{margin:0;font-size:13px}.per input{padding:9px;font-size:14px;min-width:0}
.per-b{grid-column:1/-1;display:flex;gap:8px}
@media(min-width:700px){.per{grid-template-columns:auto 180px auto 180px auto;justify-content:start}.per-b{grid-column:auto}}
.sx{position:fixed;inset:0;z-index:20;background:rgba(5,8,12,.85);display:flex;align-items:center;justify-content:center;padding:16px}
.sx .card{width:100%;max-width:360px}
.filtro{display:flex;gap:8px;align-items:center;margin-bottom:12px}.filtro input{flex:1}
.muted{color:var(--muted);font-size:14px}
.h{font-weight:700;margin-bottom:4px}
.msg{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:var(--accent);color:#04201d;padding:10px 18px;border-radius:20px;font-weight:600;display:none;z-index:9}
.sign{text-align:center;color:var(--muted);font-size:12px;padding:24px 16px;line-height:1.6}
.sign a{color:var(--accent);text-decoration:none}
.login{max-width:360px;margin:12vh auto;padding:16px}
.login h1{text-align:center}.login h1 span{color:var(--accent)}
.err{color:var(--danger);text-align:center;margin-top:10px}
.chips{display:flex;gap:6px;overflow-x:auto;padding-bottom:6px}
.chips button{flex:0 0 auto;background:#0b0f14;color:var(--text);border:1px solid var(--line);border-radius:16px;padding:7px 12px;font-size:14px;cursor:pointer}
.chips button.on{background:var(--accent);border-color:var(--accent);color:#04201d;font-weight:600}
.btn.danger{background:var(--danger);color:#fff}
.danger-box{border-color:#5a2522}
`;


const BG_HTML = '<div class="bg" aria-hidden="true"><svg class="mkt" viewBox="0 0 1400 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#32bcad" stop-opacity=".22"/><stop offset="1" stop-color="#32bcad" stop-opacity="0"/></linearGradient></defs><g class="gl" stroke="rgba(255,255,255,.05)" stroke-dasharray="2 6"><line x1="0" y1="100" x2="1400" y2="100"/><line x1="0" y1="200" x2="1400" y2="200"/><line x1="0" y1="300" x2="1400" y2="300"/><line x1="0" y1="400" x2="1400" y2="400"/><line x1="0" y1="500" x2="1400" y2="500"/><line x1="0" y1="600" x2="1400" y2="600"/></g><path class="ar" d="M0,550 L24,548 L47,542 L71,542 L95,542 L119,528 L142,512 L166,518 L190,508 L214,499 L237,508 L261,505 L285,510 L308,507 L332,507 L356,495 L380,496 L403,502 L427,500 L451,503 L475,505 L498,490 L522,494 L546,494 L569,485 L593,470 L617,477 L641,473 L664,476 L688,482 L712,485 L736,493 L759,487 L783,492 L807,488 L831,496 L854,503 L878,489 L902,477 L925,467 L949,476 L973,471 L997,471 L1020,463 L1044,460 L1068,454 L1092,447 L1115,447 L1139,446 L1163,453 L1186,455 L1210,463 L1234,470 L1258,479 L1281,481 L1305,469 L1329,475 L1353,484 L1376,492 L1400,491 L1400,700 L0,700 Z" fill="url(#ga)"/><path class="l2" d="M0,550 L24,548 L47,542 L71,542 L95,542 L119,528 L142,512 L166,518 L190,508 L214,499 L237,508 L261,505 L285,510 L308,507 L332,507 L356,495 L380,496 L403,502 L427,500 L451,503 L475,505 L498,490 L522,494 L546,494 L569,485 L593,470 L617,477 L641,473 L664,476 L688,482 L712,485 L736,493 L759,487 L783,492 L807,488 L831,496 L854,503 L878,489 L902,477 L925,467 L949,476 L973,471 L997,471 L1020,463 L1044,460 L1068,454 L1092,447 L1115,447 L1139,446 L1163,453 L1186,455 L1210,463 L1234,470 L1258,479 L1281,481 L1305,469 L1329,475 L1353,484 L1376,492 L1400,491" fill="none" stroke="#7be3d6" stroke-width="2"/><g class="cd" stroke-width="2"><line x1="15" y1="390" x2="15" y2="449" stroke="#32bcad"/><rect x="7" y="402" width="17" height="18" fill="#32bcad"/><line x1="46" y1="343" x2="46" y2="422" stroke="#32bcad"/><rect x="37" y="368" width="17" height="35" fill="#32bcad"/><line x1="76" y1="308" x2="76" y2="377" stroke="#32bcad"/><rect x="68" y="332" width="17" height="36" fill="#32bcad"/><line x1="107" y1="312" x2="107" y2="343" stroke="#32bcad"/><rect x="98" y="322" width="17" height="10" fill="#32bcad"/><line x1="137" y1="277" x2="137" y2="334" stroke="#32bcad"/><rect x="128" y="311" width="17" height="11" fill="#32bcad"/><line x1="167" y1="259" x2="167" y2="350" stroke="#32bcad"/><rect x="159" y="287" width="17" height="24" fill="#32bcad"/><line x1="198" y1="266" x2="198" y2="326" stroke="#32bcad"/><rect x="189" y="286" width="17" height="3" fill="#32bcad"/><line x1="228" y1="215" x2="228" y2="304" stroke="#32bcad"/><rect x="220" y="250" width="17" height="36" fill="#32bcad"/><line x1="259" y1="208" x2="259" y2="268" stroke="#32bcad"/><rect x="250" y="220" width="17" height="30" fill="#32bcad"/><line x1="289" y1="206" x2="289" y2="263" stroke="#d9b25f"/><rect x="281" y="220" width="17" height="16" fill="#d9b25f"/><line x1="320" y1="216" x2="320" y2="266" stroke="#d9b25f"/><rect x="311" y="236" width="17" height="4" fill="#d9b25f"/><line x1="350" y1="195" x2="350" y2="255" stroke="#32bcad"/><rect x="341" y="205" width="17" height="35" fill="#32bcad"/><line x1="380" y1="183" x2="380" y2="229" stroke="#d9b25f"/><rect x="372" y="205" width="17" height="7" fill="#d9b25f"/><line x1="411" y1="189" x2="411" y2="229" stroke="#d9b25f"/><rect x="402" y="211" width="17" height="3" fill="#d9b25f"/><line x1="441" y1="181" x2="441" y2="242" stroke="#d9b25f"/><rect x="433" y="212" width="17" height="14" fill="#d9b25f"/><line x1="472" y1="201" x2="472" y2="262" stroke="#32bcad"/><rect x="463" y="225" width="17" height="3" fill="#32bcad"/><line x1="502" y1="208" x2="502" y2="275" stroke="#d9b25f"/><rect x="494" y="225" width="17" height="10" fill="#d9b25f"/><line x1="533" y1="182" x2="533" y2="268" stroke="#32bcad"/><rect x="524" y="204" width="17" height="32" fill="#32bcad"/><line x1="563" y1="151" x2="563" y2="213" stroke="#32bcad"/><rect x="555" y="175" width="17" height="29" fill="#32bcad"/><line x1="593" y1="142" x2="593" y2="207" stroke="#d9b25f"/><rect x="585" y="175" width="17" height="6" fill="#d9b25f"/><line x1="624" y1="162" x2="624" y2="231" stroke="#d9b25f"/><rect x="615" y="180" width="17" height="20" fill="#d9b25f"/><line x1="654" y1="174" x2="654" y2="224" stroke="#d9b25f"/><rect x="646" y="200" width="17" height="3" fill="#d9b25f"/><line x1="685" y1="163" x2="685" y2="242" stroke="#d9b25f"/><rect x="676" y="201" width="17" height="18" fill="#d9b25f"/><line x1="715" y1="209" x2="715" y2="255" stroke="#d9b25f"/><rect x="707" y="219" width="17" height="6" fill="#d9b25f"/><line x1="746" y1="184" x2="746" y2="263" stroke="#d9b25f"/><rect x="737" y="224" width="17" height="4" fill="#d9b25f"/><line x1="776" y1="188" x2="776" y2="258" stroke="#32bcad"/><rect x="768" y="208" width="17" height="20" fill="#32bcad"/><line x1="807" y1="148" x2="807" y2="222" stroke="#32bcad"/><rect x="798" y="170" width="17" height="38" fill="#32bcad"/><line x1="837" y1="150" x2="837" y2="203" stroke="#32bcad"/><rect x="828" y="160" width="17" height="10" fill="#32bcad"/><line x1="867" y1="144" x2="867" y2="181" stroke="#d9b25f"/><rect x="859" y="160" width="17" height="3" fill="#d9b25f"/><line x1="898" y1="149" x2="898" y2="202" stroke="#d9b25f"/><rect x="889" y="160" width="17" height="20" fill="#d9b25f"/><line x1="928" y1="141" x2="928" y2="214" stroke="#32bcad"/><rect x="920" y="177" width="17" height="3" fill="#32bcad"/><line x1="959" y1="161" x2="959" y2="218" stroke="#d9b25f"/><rect x="950" y="177" width="17" height="19" fill="#d9b25f"/><line x1="989" y1="145" x2="989" y2="235" stroke="#32bcad"/><rect x="981" y="181" width="17" height="15" fill="#32bcad"/><line x1="1020" y1="146" x2="1020" y2="197" stroke="#32bcad"/><rect x="1011" y="160" width="17" height="21" fill="#32bcad"/><line x1="1050" y1="136" x2="1050" y2="187" stroke="#d9b25f"/><rect x="1041" y="160" width="17" height="3" fill="#d9b25f"/><line x1="1080" y1="152" x2="1080" y2="181" stroke="#d9b25f"/><rect x="1072" y="160" width="17" height="3" fill="#d9b25f"/><line x1="1111" y1="134" x2="1111" y2="198" stroke="#d9b25f"/><rect x="1102" y="160" width="17" height="3" fill="#d9b25f"/><line x1="1141" y1="136" x2="1141" y2="195" stroke="#d9b25f"/><rect x="1133" y="160" width="17" height="7" fill="#d9b25f"/><line x1="1172" y1="158" x2="1172" y2="211" stroke="#d9b25f"/><rect x="1163" y="167" width="17" height="6" fill="#d9b25f"/><line x1="1202" y1="138" x2="1202" y2="221" stroke="#d9b25f"/><rect x="1194" y="174" width="17" height="13" fill="#d9b25f"/><line x1="1233" y1="153" x2="1233" y2="198" stroke="#32bcad"/><rect x="1224" y="174" width="17" height="13" fill="#32bcad"/><line x1="1263" y1="164" x2="1263" y2="188" stroke="#d9b25f"/><rect x="1255" y="174" width="17" height="4" fill="#d9b25f"/><line x1="1293" y1="147" x2="1293" y2="197" stroke="#32bcad"/><rect x="1285" y="160" width="17" height="18" fill="#32bcad"/><line x1="1324" y1="152" x2="1324" y2="173" stroke="#d9b25f"/><rect x="1315" y="160" width="17" height="3" fill="#d9b25f"/><line x1="1354" y1="140" x2="1354" y2="169" stroke="#d9b25f"/><rect x="1346" y="160" width="17" height="3" fill="#d9b25f"/><line x1="1385" y1="132" x2="1385" y2="193" stroke="#d9b25f"/><rect x="1376" y="160" width="17" height="20" fill="#d9b25f"/></g><path class="l1" d="M15,411 L46,385 L76,350 L107,327 L137,317 L167,299 L198,287 L228,268 L259,235 L289,228 L320,238 L350,222 L380,208 L411,211 L441,219 L472,226 L502,230 L533,220 L563,189 L593,178 L624,190 L654,201 L685,210 L715,221 L746,226 L776,219 L807,189 L837,165 L867,160 L898,170 L928,179 L959,187 L989,189 L1020,171 L1050,160 L1080,160 L1111,160 L1141,164 L1172,171 L1202,180 L1233,181 L1263,176 L1293,169 L1324,160 L1354,160 L1385,170" fill="none" stroke="#e8f1f0" stroke-width="1.6" stroke-opacity=".55"/></svg><svg class="net" viewBox="0 0 400 300" aria-hidden="true"><g stroke="rgba(123,227,214,.35)" stroke-width="1"><line x1="183" y1="166" x2="203" y2="173"/><line x1="183" y1="166" x2="255" y2="180"/><line x1="353" y1="141" x2="255" y2="180"/><line x1="353" y1="141" x2="374" y2="271"/><line x1="203" y1="173" x2="255" y2="180"/><line x1="86" y1="153" x2="31" y2="141"/><line x1="86" y1="153" x2="54" y2="99"/><line x1="247" y1="226" x2="255" y2="180"/><line x1="247" y1="226" x2="203" y2="173"/><line x1="54" y1="99" x2="88" y2="83"/><line x1="54" y1="99" x2="31" y2="141"/><line x1="53" y1="231" x2="86" y2="153"/><line x1="53" y1="231" x2="31" y2="141"/><line x1="270" y1="31" x2="210" y2="35"/><line x1="270" y1="31" x2="353" y2="141"/><line x1="374" y1="271" x2="247" y2="226"/><line x1="77" y1="24" x2="88" y2="83"/><line x1="77" y1="24" x2="54" y2="99"/><line x1="210" y1="35" x2="88" y2="83"/></g><g fill="#7be3d6"><rect x="179" y="162" width="8" height="8" rx="2"/><rect x="349" y="137" width="8" height="8" rx="2"/><rect x="199" y="169" width="8" height="8" rx="2"/><rect x="82" y="149" width="8" height="8" rx="2"/><rect x="243" y="222" width="8" height="8" rx="2"/><rect x="50" y="95" width="8" height="8" rx="2"/><rect x="49" y="227" width="8" height="8" rx="2"/><rect x="266" y="27" width="8" height="8" rx="2"/><rect x="370" y="267" width="8" height="8" rx="2"/><rect x="251" y="176" width="8" height="8" rx="2"/><rect x="73" y="20" width="8" height="8" rx="2"/><rect x="206" y="31" width="8" height="8" rx="2"/><rect x="84" y="79" width="8" height="8" rx="2"/><rect x="27" y="137" width="8" height="8" rx="2"/></g></svg><span class="coin c1"><svg viewBox="0 0 24 24"><path d="M8 6h5a3 3 0 0 1 0 6H8zM8 12h6a3 3 0 0 1 0 6H8zM8 6v12M10 3.5V6M13 3.5V6M10 18v2.5M13 18v2.5"/></svg></span><span class="coin c2"><svg viewBox="0 0 24 24"><path d="M6 6h12M12 6v13M8 11h8"/></svg></span><span class="coin c3"><svg viewBox="0 0 24 24"><path d="M8 6h5a3 3 0 0 1 0 6H8zM8 12h6a3 3 0 0 1 0 6H8zM8 6v12M10 3.5V6M13 3.5V6M10 18v2.5M13 18v2.5"/></svg></span></div>';

const BG_CSS = `
.bg{position:fixed;inset:0;z-index:0;overflow:hidden;pointer-events:none}
.bg:before{content:"";position:absolute;inset:-20%;background:radial-gradient(40% 35% at 20% 15%,rgba(50,188,173,.28),transparent 70%),radial-gradient(35% 30% at 85% 85%,rgba(217,178,95,.16),transparent 70%),radial-gradient(30% 30% at 80% 10%,rgba(50,120,188,.14),transparent 70%);animation:drift 22s ease-in-out infinite alternate}
.bg:after{content:"";position:absolute;inset:0;background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:56px 56px;mask-image:radial-gradient(ellipse 70% 60% at 50% 45%,#000 30%,transparent 80%);-webkit-mask-image:radial-gradient(ellipse 70% 60% at 50% 45%,#000 30%,transparent 80%);opacity:.5}
.mkt{position:absolute;inset:0;width:100%;height:100%;opacity:.32;mask-image:radial-gradient(ellipse 85% 75% at 50% 55%,#000 35%,transparent 85%);-webkit-mask-image:radial-gradient(ellipse 85% 75% at 50% 55%,#000 35%,transparent 85%)}
.mkt .cd{opacity:.75;animation:pan 40s linear infinite alternate}
.mkt .l1{stroke-dasharray:4000;stroke-dashoffset:4000;animation:draw 6s ease-out .3s forwards}
.mkt .l2{stroke-dasharray:4000;stroke-dashoffset:4000;animation:draw 8s ease-out .6s forwards}
.mkt .ar{opacity:0;animation:fade 3s ease 1.5s forwards}
@keyframes draw{to{stroke-dashoffset:0}}@keyframes fade{to{opacity:1}}@keyframes pan{to{transform:translateX(-40px)}}
.net{position:absolute;right:-30px;top:-10px;width:460px;opacity:.28;animation:float 18s ease-in-out infinite}
.net rect{animation:pulse 3s ease-in-out infinite}.net rect:nth-child(3n){animation-delay:-1s}.net rect:nth-child(3n+1){animation-delay:-2s}
@keyframes pulse{50%{opacity:.25}}
.coin{position:absolute;display:grid;place-items:center;border-radius:50%;font-family:'Sora',sans-serif;font-weight:800;color:#2a1d05;background:radial-gradient(circle at 35% 30%,#ffe7a6,#d9b25f 45%,#8f6a22 100%);box-shadow:0 0 0 3px rgba(217,178,95,.25),0 20px 50px -10px rgba(217,178,95,.45),inset 0 -4px 10px rgba(0,0,0,.25);opacity:.38;animation:spin 16s ease-in-out infinite}
.coin svg{width:58%;height:58%;fill:none;stroke:#3a2806;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.c1{width:86px;height:86px;font-size:46px;left:7%;top:64%}
.c2{width:58px;height:58px;font-size:30px;left:16%;top:16%;animation-delay:-6s;opacity:.28}
.c3{width:66px;height:66px;font-size:36px;right:9%;bottom:10%;animation-delay:-11s;opacity:.3}
@keyframes spin{0%,100%{transform:translateY(0) rotateY(0)}50%{transform:translateY(-20px) rotateY(180deg)}}
@media(max-width:600px){.net{width:300px;right:-60px;opacity:.2}.c1{width:60px;height:60px;font-size:32px;left:-14px;top:70%}.c2{left:auto;right:6%;top:6%}.c3{display:none}}
.sym{position:absolute;font-family:'Sora',sans-serif;font-weight:700;color:rgba(123,227,214,.07);user-select:none;animation:float 14s ease-in-out infinite}
.s1{font-size:180px;left:6%;top:12%}.s2{font-size:140px;right:8%;top:58%;animation-delay:-5s;color:rgba(217,178,95,.07)}.s3{font-size:110px;left:14%;bottom:8%;animation-delay:-9s}
@keyframes drift{to{transform:translate(4%,-3%) scale(1.08)}}
@keyframes float{50%{transform:translateY(-18px) rotate(-4deg)}}
`;

const APP_BG_CSS = `
.bg{--line:rgba(255,255,255,.06);opacity:.75}
.bg,.bg *,.bg:before,.bg:after{animation:none!important}
.mkt .l1,.mkt .l2{stroke-dashoffset:0}.mkt .ar{opacity:1}
header,nav,main,.sign,.banner{position:relative;z-index:1}
header{background:rgba(22,27,34,.82);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
nav{background:transparent}
.card,.stat{backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
`;
const HEAD = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0d1117"><link rel="manifest" href="/manifest.webmanifest"><link rel="icon" type="image/png" sizes="32x32" href="/favicon.png"><link rel="icon" type="image/svg+xml" href="/icons/icon.svg"><link rel="apple-touch-icon" href="/icons/apple-touch-icon.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="JR"><title>JR Intermediações</title><style>' + CSS + BG_CSS + APP_BG_CSS + '</style></head><body>' + BG_HTML;

const LOGIN_CSS = `
:root{--bg:#070b10;--ink:#e8f1f0;--mut:#8a9aa3;--line:rgba(255,255,255,.09);--acc:#32bcad;--acc2:#7be3d6;--gold:#d9b25f;--err:#ff7a70}
*{box-sizing:border-box}html,body{height:100%}
body{margin:0;background:var(--bg);color:var(--ink);font-family:'Manrope',system-ui,-apple-system,Segoe UI,Roboto,sans-serif;-webkit-font-smoothing:antialiased;overflow-x:hidden}
.bg{position:fixed;inset:0;z-index:0;overflow:hidden;pointer-events:none}
.bg:before{content:"";position:absolute;inset:-20%;background:radial-gradient(40% 35% at 20% 15%,rgba(50,188,173,.28),transparent 70%),radial-gradient(35% 30% at 85% 85%,rgba(217,178,95,.16),transparent 70%),radial-gradient(30% 30% at 80% 10%,rgba(50,120,188,.14),transparent 70%);animation:drift 22s ease-in-out infinite alternate}
.bg:after{content:"";position:absolute;inset:0;background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:56px 56px;mask-image:radial-gradient(ellipse 70% 60% at 50% 45%,#000 30%,transparent 80%);-webkit-mask-image:radial-gradient(ellipse 70% 60% at 50% 45%,#000 30%,transparent 80%);opacity:.5}
.mkt{position:absolute;inset:0;width:100%;height:100%;opacity:.32;mask-image:radial-gradient(ellipse 85% 75% at 50% 55%,#000 35%,transparent 85%);-webkit-mask-image:radial-gradient(ellipse 85% 75% at 50% 55%,#000 35%,transparent 85%)}
.mkt .cd{opacity:.75;animation:pan 40s linear infinite alternate}
.mkt .l1{stroke-dasharray:4000;stroke-dashoffset:4000;animation:draw 6s ease-out .3s forwards}
.mkt .l2{stroke-dasharray:4000;stroke-dashoffset:4000;animation:draw 8s ease-out .6s forwards}
.mkt .ar{opacity:0;animation:fade 3s ease 1.5s forwards}
@keyframes draw{to{stroke-dashoffset:0}}@keyframes fade{to{opacity:1}}@keyframes pan{to{transform:translateX(-40px)}}
.net{position:absolute;right:-30px;top:-10px;width:460px;opacity:.28;animation:float 18s ease-in-out infinite}
.net rect{animation:pulse 3s ease-in-out infinite}.net rect:nth-child(3n){animation-delay:-1s}.net rect:nth-child(3n+1){animation-delay:-2s}
@keyframes pulse{50%{opacity:.25}}
.coin{position:absolute;display:grid;place-items:center;border-radius:50%;font-family:'Sora',sans-serif;font-weight:800;color:#2a1d05;background:radial-gradient(circle at 35% 30%,#ffe7a6,#d9b25f 45%,#8f6a22 100%);box-shadow:0 0 0 3px rgba(217,178,95,.25),0 20px 50px -10px rgba(217,178,95,.45),inset 0 -4px 10px rgba(0,0,0,.25);opacity:.38;animation:spin 16s ease-in-out infinite}
.coin svg{width:58%;height:58%;fill:none;stroke:#3a2806;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.c1{width:86px;height:86px;font-size:46px;left:7%;top:64%}
.c2{width:58px;height:58px;font-size:30px;left:16%;top:16%;animation-delay:-6s;opacity:.28}
.c3{width:66px;height:66px;font-size:36px;right:9%;bottom:10%;animation-delay:-11s;opacity:.3}
@keyframes spin{0%,100%{transform:translateY(0) rotateY(0)}50%{transform:translateY(-20px) rotateY(180deg)}}
@media(max-width:600px){.net{width:300px;right:-60px;opacity:.2}.c1{width:60px;height:60px;font-size:32px;left:-14px;top:70%}.c2{left:auto;right:6%;top:6%}.c3{display:none}}
.sym{position:absolute;font-family:'Sora',sans-serif;font-weight:700;color:rgba(123,227,214,.07);user-select:none;animation:float 14s ease-in-out infinite}
.s1{font-size:180px;left:6%;top:12%}.s2{font-size:140px;right:8%;top:58%;animation-delay:-5s;color:rgba(217,178,95,.07)}.s3{font-size:110px;left:14%;bottom:8%;animation-delay:-9s}
@keyframes drift{to{transform:translate(4%,-3%) scale(1.08)}}
@keyframes float{50%{transform:translateY(-18px) rotate(-4deg)}}
@keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.wrap{position:relative;z-index:1;min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:32px max(16px,env(safe-area-inset-left,0px)) 24px}
.brand{text-align:center;margin-bottom:26px;animation:rise .7s ease both}
.mark{display:block;width:84px;height:84px;margin:0 auto 18px;border-radius:22px;box-shadow:0 18px 50px -12px rgba(50,188,173,.55),0 0 0 1px rgba(255,255,255,.08)}
.mark span{font-family:'Sora',sans-serif;font-weight:800;font-size:30px;letter-spacing:-1px;color:#04201d;position:relative;z-index:1}
.brand h1{margin:0;font-family:'Sora',sans-serif;font-weight:700;font-size:28px;letter-spacing:-.5px}
.brand h1 b{background:linear-gradient(90deg,var(--acc),var(--acc2));-webkit-background-clip:text;background-clip:text;color:transparent;font-weight:700}
.brand p{margin:8px 0 0;color:var(--mut);font-size:13px;letter-spacing:.22em;text-transform:uppercase}
.panel{width:100%;max-width:380px;padding:28px 24px 24px;border-radius:22px;background:linear-gradient(180deg,rgba(22,30,38,.82),rgba(13,19,25,.88));border:1px solid rgba(255,255,255,.08);box-shadow:0 30px 80px -30px rgba(0,0,0,.8),inset 0 1px 0 rgba(255,255,255,.06);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);animation:rise .7s .12s ease both}
.panel h2{margin:0 0 4px;font-size:18px;font-weight:700}
.panel .sub{margin:0 0 20px;color:var(--mut);font-size:14px}
.fld{position:relative;margin-bottom:14px}
.fld label{display:block;font-size:12px;color:var(--mut);margin:0 0 6px;letter-spacing:.04em}
.fld svg.ic{position:absolute;left:14px;bottom:15px;width:18px;height:18px;stroke:var(--mut);fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.fld input{width:100%;padding:14px 44px 14px 44px;border-radius:12px;border:1px solid rgba(255,255,255,.1);background:rgba(4,8,12,.6);color:var(--ink);font-size:16px;font-family:inherit;transition:border-color .2s,box-shadow .2s}
.fld input:focus{outline:none;border-color:var(--acc);box-shadow:0 0 0 4px rgba(50,188,173,.16)}
.fld input:focus+svg.ic,.fld:focus-within svg.ic{stroke:var(--acc2)}
.eye{position:absolute;right:8px;bottom:8px;width:34px;height:34px;border:0;border-radius:8px;background:transparent;color:var(--mut);cursor:pointer;display:grid;place-items:center}
.eye:hover{color:var(--ink);background:rgba(255,255,255,.05)}
.eye svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.go{width:100%;margin-top:8px;padding:15px;border:0;border-radius:12px;font-family:inherit;font-size:16px;font-weight:700;color:#04201d;cursor:pointer;background:linear-gradient(90deg,#32bcad,#7be3d6);box-shadow:0 14px 34px -14px rgba(50,188,173,.9);display:flex;align-items:center;justify-content:center;gap:10px;transition:transform .15s,box-shadow .2s}
.go:hover{transform:translateY(-1px);box-shadow:0 18px 40px -14px rgba(50,188,173,1)}
.go:active{transform:none}.go svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.go.wait{opacity:.75;pointer-events:none}
.err{display:flex;gap:10px;align-items:center;margin:0 0 16px;padding:11px 12px;border-radius:10px;background:rgba(255,122,112,.1);border:1px solid rgba(255,122,112,.3);color:#ffb3ad;font-size:14px}
.sec{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:18px;color:var(--mut);font-size:12px}
.sec svg{width:14px;height:14px;stroke:var(--gold);fill:none;stroke-width:1.8}
.ver{margin-top:22px;color:rgba(138,154,163,.6);font-size:12px;animation:rise .7s .24s ease both}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

const LOGIN = (erro) => '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#070b10"><link rel="manifest" href="/manifest.webmanifest"><link rel="icon" type="image/png" sizes="32x32" href="/favicon.png"><link rel="icon" type="image/svg+xml" href="/icons/icon.svg"><link rel="apple-touch-icon" href="/icons/apple-touch-icon.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="JR"><title>JR Intermediações</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700&family=Sora:wght@600;700;800&display=swap" rel="stylesheet"><style>' + LOGIN_CSS + '</style></head><body>'
 + BG_HTML
 + '<main class="wrap"><div class="brand"><img class="mark" src="/icons/icon-192.png" alt="" width="76" height="76"><h1>JR <b>Intermediações</b></h1><p>Controle</p></div>'
 + '<form class="panel" method="post" action="/login" onsubmit="this.querySelector(\'.go\').classList.add(\'wait\')"><h2>Entrar</h2><p class="sub">Use o seu usuário e senha.</p>'
 + (erro ? '<div class="err" role="alert">Usuário ou senha incorretos. Tente de novo.</div>' : '')
 + '<div class="fld"><label for="u">Usuário</label><input id="u" name="usuario" autocapitalize="none" autocomplete="username" spellcheck="false" autofocus required><svg class="ic" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg></div>'
 + '<div class="fld"><label for="s">Senha</label><input id="s" type="password" name="senha" autocomplete="current-password" required><svg class="ic" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg><button type="button" class="eye" aria-label="Mostrar senha" onclick="var i=document.getElementById(\'s\');i.type=i.type===\'password\'?\'text\':\'password\';this.setAttribute(\'aria-label\',i.type===\'password\'?\'Mostrar senha\':\'Esconder senha\')"><svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button></div>'
 + '<button class="go">Entrar<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>'
 + '<div class="sec"><svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/></svg>Acesso restrito à equipe</div></form>'
 + '<div class="ver">JR Intermediações ' + VERSION + '</div></main></body></html>';

const APP_JS = `
var D={me:{},funcionarios:[],cambios:[],entregas:[],fechamentos:[],creditos:[]};var HF=null;
var PERMS=${JSON.stringify(PERMS)};
var F2=new Intl.NumberFormat('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
var F4=new Intl.NumberFormat('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:4});
function usd(v){return 'US$ '+F2.format(v||0)}
function brl(v){return 'R$ '+F2.format(v||0)}
function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function num(v){v=String(v||'').trim().replace(/\\s/g,'');if(v.indexOf(',')>=0){v=v.replace(/\\./g,'').replace(',','.')}else if(/^\\d{1,3}(\\.\\d{3})+$/.test(v)){v=v.replace(/\\./g,'')}var n=parseFloat(v);return isNaN(n)?0:n}
function dt(iso){var d=new Date(iso);return d.toLocaleDateString('pt-BR')+' '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}
function hoje(iso){return new Date(iso).toDateString()===new Date().toDateString()}
function msg(t){var m=$('msg');m.textContent=t;m.style.display='block';setTimeout(function(){m.style.display='none'},2000)}
function api(method,path,body){return fetch('/api/'+path,{method:method,headers:{'content-type':'application/json'},body:body?JSON.stringify(body):undefined}).then(function(r){if(r.status===401){location.reload();throw 0}return r.json()}).then(function(j){if(j.erro){alert(j.erro);throw 0}return j})}
var ETAG='';function pegaDados(force){return fetch('/api/dados',{cache:'no-store',headers:(!force&&ETAG)?{'if-none-match':ETAG}:{}}).then(function(r){if(r.status===401){location.reload();throw 0}if(r.status===304)return null;ETAG=r.headers.get('etag')||'';return r.json()})}
function carregar(){return pegaDados(true).then(function(j){if(j){if(j.erro){alert(j.erro);throw 0}var c=D.cotacao;D=j;if(c)D.cotacao=c;render()}})}
function pode(p){return D.me.admin||D.me[p]}
function todos(){return D.me.admin||D.me.p_ver_todos}
function nomeF(id){for(var i=0;i<D.funcionarios.length;i++)if(D.funcionarios[i].id===id)return D.funcionarios[i].nome;return '—'}
function tab(t){var b=document.querySelectorAll('nav button');for(var i=0;i<b.length;i++)b[i].classList.toggle('on',b[i].dataset.t===t);var s=document.querySelectorAll('section');for(var k=0;k<s.length;k++)s[k].classList.toggle('on',s[k].id==='t-'+t);if(t==='cambio')$('c-data').textContent=new Date().toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'})}
function opts(sel,comSaldo,vazio){var h=vazio?'<option value="">'+vazio+'</option>':'';D.funcionarios.forEach(function(f){h+='<option value="'+f.id+'">'+esc(f.nome)+(comSaldo?' — '+usd(f.saldo):'')+'</option>'});var v=$(sel).value;$(sel).innerHTML=h;if(v)$(sel).value=v}
function render(){
 $('who').innerHTML=esc(D.me.nome)+(D.me.admin?' · admin':'')+'<br>'+(D.como?'':(D.me.id?'<a href="#" onclick="abrirSenha(false);return false">Trocar senha</a> · ':'')+'<a href="/logout">Sair</a>');
 if(D.me.trocar_senha&&!D.como&&$('sx').style.display!=='flex')abrirSenha(true);
 $('banner').style.display=D.como?'':'none';$('banner').innerHTML='Você está vendo como <b>'+esc(D.me.nome)+'</b><a href="/voltar">Voltar ao administrador</a>';
 var vis={saldos:1,cambio:pode('p_cambio'),hist:1,func:D.me.admin,busca:1,reais:D.me.admin,fech:D.me.admin};
 var b=document.querySelectorAll('nav button');for(var i=0;i<b.length;i++)b[i].style.display=vis[b[i].dataset.t]?'':'none';
 document.querySelector('nav [data-t=hist]').textContent=todos()?'Por funcionário':'Meus lançamentos';
 var tu=0,tr=0,tc=0,tot=0;D.cambios.forEach(function(c){if(hoje(c.criado)){tu+=c.usd;tr+=c.reais;tc++}});D.funcionarios.forEach(function(f){tot+=f.saldo});
 var tb=D.reais_disp||0;
 $('resumo').innerHTML='<div class="stat"><span>'+(todos()?'Dólares com funcionários':'Meus dólares')+'</span><b>'+usd(tot)+'</b></div>'+(D.me.admin?'<div class="stat rd"><span>Reais disponíveis</span><b class="'+(tb<0?'neg':'')+'">'+brl(tb)+'</b></div>':'<div class="stat"><span>Lançamentos hoje</span><b>'+tc+'</b></div>')+'<div class="stat"><span>Recebido hoje</span><b>'+usd(tu)+'</b></div><div class="stat"><span>Pago em reais hoje</span><b>'+brl(tr)+'</b></div>'+(D.me.admin?'<div class="stat tm"><span>Taxa média hoje</span><b>'+(tu?F4.format(tr/tu):'—')+'</b></div>':'');
 var h='';D.funcionarios.forEach(function(f){h+='<tr class="lk" onclick="verLista('+f.id+')"><td class="nm">'+esc(f.nome)+(f.saldo_inicial?'<span class="sm">anterior '+F2.format(f.saldo_inicial)+'</span>':'')+'</td><td class="n">'+F2.format(f.reais)+'</td><td class="n '+(f.saldo<0?'neg':'pos')+'">'+F2.format(f.saldo)+'</td><td class="x"><button class="ver" onclick="verLista('+f.id+')">Ver</button></td></tr>'});
 if(h)h='<div class="tw"><table class="tbl"><thead><tr><th>Funcionário</th><th class="n">Reais pagos</th><th class="n">Saldo US$</th><th class="x"></th></tr></thead><tbody>'+h+'</tbody></table></div>';
 $('lista-saldos').innerHTML=h||'<div class="muted">'+(D.me.admin?'Cadastre os funcionários na aba Funcionários.':'Nada ainda.')+'</div>';
 
 opts('c-func',false,'Escolha o funcionário');
 $('c-func-box').style.display='none';
 if(D.me.admin){var xh='';D.fechamentos.forEach(function(x){var r=JSON.parse(x.resumo||'{}');xh+='<div class="row"><div><div class="t">'+dt(x.criado)+'</div><div class="s">'+r.qtd+' lançamento(s) · recebido '+usd(r.usd)+' · pago '+brl(r.reais)+' · saídas '+usd(r.entregue)+'</div><div class="s">'+(r.funcs||[]).map(function(f){return esc(f.nome)+': '+usd(f.saldo)}).join(' · ')+'</div></div></div>'});$('lista-fech').innerHTML=xh||'<div class="muted">Nenhum fechamento ainda.</div>'}
 if(D.me.admin){var fh='';D.funcionarios.forEach(function(f){var ps=[];PERMS.forEach(function(p){if(f[p[0]])ps.push(p[1].split(' (')[0])});fh+='<div class="row"><div><div class="t">'+esc(f.nome)+'</div><div class="s">'+(f.usuario?'Usuário: '+esc(f.usuario):'Sem acesso ao sistema')+' · saldo '+usd(f.saldo)+'</div>'+(ps.length?'<div class="s">'+esc(ps.join(' · '))+'</div>':'')+'</div><div class="acts">'+(f.usuario&&f.id!==D.me.id?'<button class="edit as" onclick="entrarComo('+f.id+')">Entrar</button>':'')+'<button class="edit" onclick="editFunc('+f.id+')">Editar</button><button class="del" onclick="delFunc('+f.id+')">Excluir</button></div></div>'});$('lista-func').innerHTML=fh||'<div class="muted">Nenhum funcionário ainda.</div>'}
  var pend=D.entregas.filter(function(e){return e.status==='pendente'}),ph='';
 pend.forEach(function(e){ph+='<div class="row"><div><div class="t">'+esc(nomeF(e.funcionario_id))+' · '+usd(e.usd)+'</div><div class="s">'+(e.tipo==='saida'?'Saída':'Saída')+(e.obs?' · '+esc(e.obs):'')+' · '+dt(e.criado)+'</div></div>'+(D.me.admin?'<div class="acts"><button class="edit ok" onclick="decidir('+e.id+',1)">Aceitar</button><button class="del" onclick="decidir('+e.id+',0)">Recusar</button></div>':'')+'</div>'});
 $('aprov').style.display=pend.length?'':'none';$('aprov-lista').innerHTML=ph;
 document.querySelector('nav [data-t=saldos]').textContent='Saldos'+(D.me.admin&&pend.length?' ('+pend.length+')':'');
  if(D.me.admin)extrato();$('r-disp').textContent=brl(D.reais_disp||0);$('c-disp').style.display=D.me.admin?'':'none';if(D.me.admin)$('c-disp').innerHTML='Reais disponíveis: <b class="'+((D.reais_disp||0)<0?'neg':'')+'">'+brl(D.reais_disp||0)+'</b>';
  pintaCot();
 hist();calc();listaCambio();buscar();
}
function pintaCot(){var ct=COTX||D.cotacao;if(!ct)return;$('cot').style.display='';
 function q(nm,x,extra){if(!x)return '<span class="q"><span class="lb">'+nm+'</span><span class="r"><b>R$ …</b></span></span>';var pc=x.p;return '<span class="q"><span class="lb">'+nm+(extra||'')+'</span><span class="r"><b>R$ '+F4.format(x.v)+'</b>'+(pc!=null&&!isNaN(pc)?'<span class="'+(pc>=0?'up':'dn')+'">'+(pc>=0?'▲':'▼')+F2.format(Math.abs(pc))+'%</span>':'')+'</span></span>'}
 $('cot').innerHTML=q('Dólar',ct.dolar,ct.dolar&&ct.dolar.fechado?' <small>· fechado</small>':'')+q('USDT',ct.usdt)+'<small class="hr">'+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',second:'2-digit'})+'</small>';
}

var MR=0;
function modoR(m){MR=m;$('r-add').classList.toggle('on',!m);$('r-sub').classList.toggle('on',!!m);$('r-btn').textContent=m?'Retirar':'Salvar'}
function salvarReais(ev){ev.preventDefault();var v=num($('r-val').value);if(!$('r-obs').value.trim())return alert('Informe o nome');if(v<=0)return alert('Informe o valor em reais');api('POST','reais',{valor:v,obs:$('r-obs').value.trim(),retirar:MR?1:0}).then(function(){$('r-val').value='';$('r-obs').value='';msg(MR?'Reais retirados':'Reais colocados');modoR(0);carregar()})}
function extrato(){
 var L=[];D.creditos.forEach(function(r){L.push({t:r.criado,v:r.valor,n:r.obs==='SALDO ANTERIOR'?'Saldo anterior':(r.obs||(r.valor<0?'Retirada':'Reais colocados')),s:r.valor<0?'Retirado':(r.obs==='SALDO ANTERIOR'?'':'Colocado'),id:r.id,k:'r'})});
 D.cambios.forEach(function(c){L.push({t:c.criado,v:-c.reais,n:c.cliente||'Sem nome',s:(c.chave?c.chave+' · ':'')+nomeF(c.funcionario_id)+' · '+F2.format(c.usd)+' US$ a '+F4.format(c.cotacao),k:'c'})});
 L.sort(function(a,b){return a.t<b.t?-1:1});var sal=0;L.forEach(function(x){sal+=x.v;x.sal=sal});L.reverse();
 var h='';L.forEach(function(x){var d=new Date(x.t),q=('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'<span class="sm">'+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)+'</span>';
  h+='<tr><td>'+q+'</td><td class="nm">'+esc(x.n)+(x.s?'<span class="sm">'+esc(x.s)+'</span>':'')+'</td><td class="n '+(x.v<0?'ent':'brl')+'">'+(x.v<0?'−':'+')+F2.format(Math.abs(x.v))+'</td><td class="n '+(x.sal<0?'neg':'')+'">'+F2.format(x.sal)+'</td><td class="x">'+(x.k==='r'?'<button class="del" onclick="delR('+x.id+')" aria-label="Excluir">✕</button>':'')+'</td></tr>'});
 $('rx-lista').innerHTML=h?'<div class="tw"><table class="tbl cp"><thead><tr><th>Data</th><th>Nome</th><th class="n">Valor R$</th><th class="n">Saldo R$</th><th class="x"></th></tr></thead><tbody>'+h+'</tbody></table></div>':'<div class="muted">Nenhum movimento de reais ainda.</div>';
}
function delR(id){if(confirm('Excluir este lançamento de reais?'))api('DELETE','reais/'+id).then(carregar)}
function semAc(t){return String(t==null?'':t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function marca(t,q){var s=String(t==null?'':t),n=semAc(s),i=q?n.indexOf(q):-1;if(i<0)return esc(s);return esc(s.slice(0,i))+'<mark>'+esc(s.slice(i,i+q.length))+'</mark>'+esc(s.slice(i+q.length))}
function buscar(){
 if(!D.me)return;var adm=!!D.me.admin;var raw=$('q').value.trim(),q=semAc(raw),qd=raw.replace(/[^0-9]/g,''),out=$('q-res');
 $('q').placeholder=adm?'Buscar por nome, chave ou valor':'Buscar por nome ou chave';$('q-info').textContent=adm?'Digite pelo menos 2 letras ou números. A busca vale para os lançamentos, as saídas e os reais desde o último fechamento.':'Digite pelo menos 2 letras. A busca procura pelo nome do cliente ou pela chave nos seus lançamentos desde o último fechamento.';
 if(q.length<2){out.innerHTML='';$('q-info').style.display='';return}
 $('q-info').style.display='none';
 function num(v){return [F2.format(v),String(v),String(Math.round(v))]}
 function bate(textos,nums){var t=semAc(textos.join(' '));if(t.indexOf(q)>=0)return true;if(qd.length>=2){for(var i=0;i<nums.length;i++){var ns=num(nums[i]);for(var k=0;k<ns.length;k++){if(ns[k].replace(/[^0-9]/g,'').indexOf(qd)>=0)return true}}}return false}
 var L=[];
 D.cambios.forEach(function(c){if(adm?bate([c.cliente,c.chave,nomeF(c.funcionario_id)],[c.usd,c.reais,c.cotacao]):semAc([c.cliente,c.chave].join(' ')).indexOf(q)>=0)L.push({t:c.criado,k:'c',x:c})});
 if(adm)D.entregas.forEach(function(e){if(bate(['saida','saída',e.obs,nomeF(e.funcionario_id)],[e.usd]))L.push({t:e.criado,k:'e',x:e})});
 if(adm)(D.creditos||[]).forEach(function(r){if(bate(['reais',r.obs],[Math.abs(r.valor)]))L.push({t:r.criado,k:'r',x:r})});
 L.sort(function(a,b){return a.t<b.t?1:-1});
 var h='',tu=0,tr=0;L.slice(0,300).forEach(function(i){var x=i.x,d=new Date(i.t),dd=('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'<span class="sm">'+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)+'</span>';
  if(i.k==='c'&&!adm){h+='<tr><td class="nm">'+marca(x.cliente||'Sem nome',q)+'</td><td class="nm">'+(x.chave?marca(x.chave,q):'<span class="muted">—</span>')+'</td></tr>'}
  else if(i.k==='c'){tu+=x.usd;tr+=x.reais;h+='<tr><td>'+dd+'</td><td class="nm">'+marca(x.cliente||'Sem nome',q)+(x.chave?'<span class="sm ch">'+marca(x.chave,q)+'</span>':'')+'<span class="sm">'+(adm?marca(nomeF(x.funcionario_id),q)+' · ':'')+'taxa '+F4.format(x.cotacao)+'</span></td><td class="n">'+F2.format(x.usd)+'</td><td class="n">'+F2.format(x.reais)+'</td></tr>'}
  else if(i.k==='e'){h+='<tr><td>'+dd+'</td><td class="nm ent">Saída'+(x.obs?'<span class="sm">'+marca(x.obs,q)+'</span>':'')+'<span class="sm">'+marca(nomeF(x.funcionario_id),q)+(x.status==='pendente'?' · aguardando':x.status==='recusada'?' · recusada':'')+'</span></td><td class="n ent">−'+F2.format(x.usd)+'</td><td class="n"></td></tr>'}
  else{h+='<tr><td>'+dd+'</td><td class="nm brl">'+(x.valor<0?'Reais retirados':'Reais colocados')+(x.obs?'<span class="sm">'+marca(x.obs,q)+'</span>':'')+'</td><td class="n"></td><td class="n brl">'+(x.valor<0?'−':'+')+F2.format(Math.abs(x.valor))+'</td></tr>'}});
 if(!adm){out.innerHTML=L.length?'<div class="muted" style="margin-bottom:6px">'+L.length+' resultado'+(L.length>1?'s':'')+'</div><div class="tw"><table class="tbl cp"><thead><tr><th>Nome</th><th>Chave</th></tr></thead><tbody>'+h+'</tbody></table></div>':'<div class="muted">Nada encontrado para "'+esc(raw)+'".</div>';return}
 out.innerHTML=L.length?'<div class="muted" style="margin-bottom:6px">'+L.length+' resultado'+(L.length>1?'s':'')+(L.length>300?' (mostrando os 300 mais recentes)':'')+(tu?' · lançamentos: '+usd(tu)+' / '+brl(tr):'')+'</div><div class="tw"><table class="tbl cp"><thead><tr><th>Data</th><th>Nome</th><th class="n">Dólar</th><th class="n">Reais</th></tr></thead><tbody>'+h+'</tbody></table></div>':'<div class="muted">Nada encontrado para "'+esc(raw)+'".</div>';
}
function verF(id){HF=id;hist()}
function verLista(id){HF=todos()?id:D.me.id;tab('hist');hist();window.scrollTo(0,0)}
function hist(){
 if(!todos())HF=D.me.id;
 var f=HF,L=[],ex=pode('p_excluir'),de=$('h-de').value,ate=$('h-ate').value;
 function noP(x){var d=ymd(x.criado);return (!de||d>=de)&&(!ate||d<=ate)}
 if(todos()){var ch='<button class="'+(f?'':'on')+'" onclick="verF(null)">Todos</button>';D.funcionarios.forEach(function(x){ch+='<button class="'+(f===x.id?'on':'')+'" onclick="verF('+x.id+')">'+esc(x.nome)+'</button>'});$('h-chips').innerHTML=ch}else $('h-chips').innerHTML='';
 var qc=0,ru=0,rr=0,en=0,sd=0;D.cambios.forEach(function(c){if((!f||c.funcionario_id===f)&&noP(c)){qc++;ru+=c.usd;rr+=c.reais}});D.entregas.forEach(function(e){if((!f||e.funcionario_id===f)&&eok(e)&&noP(e))en+=e.usd});D.funcionarios.forEach(function(x){if(!f||x.id===f)sd+=x.saldo});
 $('h-resumo').innerHTML='<div class="stat"><span>Saldo em dólar</span><b>'+usd(sd)+'</b></div>'+(D.me.admin?'<div class="stat rd"><span>Reais disponíveis</span><b class="'+((D.reais_disp||0)<0?'neg':'')+'">'+brl(D.reais_disp||0)+'</b></div>':'<div class="stat"><span>Lançamentos no período</span><b>'+qc+'</b></div>')+'<div class="stat"><span>Recebido no período</span><b>'+usd(ru)+'</b></div><div class="stat"><span>Pago em reais</span><b>'+brl(rr)+'</b></div><div class="stat"><span>Saídas</span><b>'+usd(en)+'</b></div>'+(D.me.admin?'<div class="stat tm"><span>Taxa média no período</span><b>'+(ru?F4.format(rr/ru):'—')+'</b></div>':'');
 $('h-resumo').classList.toggle('adm',!!D.me.admin);$('resumo').classList.toggle('adm',!!D.me.admin);
 D.cambios.forEach(function(c){if((!f||c.funcionario_id===f)&&noP(c))L.push({k:'c',x:c})});
 D.entregas.forEach(function(e){if((!f||e.funcionario_id===f)&&noP(e))L.push({k:'e',x:e})});
 if(!f)D.creditos.forEach(function(r){if(noP(r))L.push({k:'r',x:r})});
 L.sort(function(a,b){return a.x.criado<b.x.criado?1:-1});
 var h='',mf=todos()&&!f;L.forEach(function(i){var x=i.x,d=new Date(x.criado),q=('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'<span class="sm">'+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)+'</span>',sub=mf?esc(nomeF(x.funcionario_id)):'';sub=sub?'<span class="sm">'+sub+'</span>':'';
  if(i.k==='c'){h+='<tr><td>'+q+'</td><td class="nm">'+esc(x.cliente||'Sem nome')+(x.chave?'<span class="sm ch">'+esc(x.chave)+'</span>':'')+sub+'</td><td class="n">'+F4.format(x.cotacao)+'</td><td class="n">'+F2.format(x.usd)+'</td><td class="n">'+F2.format(x.reais)+'</td>'+(ex?'<td class="x"><button class="del" onclick="delC('+x.id+')" aria-label="Excluir">✕</button></td>':'')+'</tr>'}
  else if(i.k==='r'){var neg=x.valor<0;h+='<tr><td>'+q+'</td><td class="nm brl">'+(neg?'Reais retirados':(x.obs==='SALDO ANTERIOR'?'Saldo anterior':'Reais colocados'))+(x.obs&&x.obs!=='SALDO ANTERIOR'?'<span class="sm">'+esc(x.obs)+'</span>':'')+'</td><td class="n"></td><td class="n"></td><td class="n brl">'+(neg?'−':'+')+F2.format(Math.abs(x.valor))+'</td>'+(ex?'<td class="x">'+(D.me.admin?'<button class="del" onclick="delR('+x.id+')" aria-label="Excluir">✕</button>':'')+'</td>':'')+'</tr>'}
  else{h+='<tr><td>'+q+'</td><td class="nm ent">'+'Saída'+(x.obs&&x.obs.toUpperCase()!=='ENTREGOU AO DONO'?'<span class="sm">'+esc(x.obs)+'</span>':'')+sub+stTag(x)+'</td><td class="n"></td><td class="n ent">−'+F2.format(x.usd)+'</td><td class="n"></td>'+(ex?'<td class="x"><button class="del" onclick="delE('+x.id+')" aria-label="Excluir">✕</button></td>':'')+'</tr>'}});
 if(h)h='<div class="tw"><table class="tbl cp"><thead><tr><th>Data</th><th>Nome</th><th class="n">Taxa</th><th class="n">Dólar</th><th class="n">Reais</th>'+(ex?'<th class="x"></th>':'')+'</tr></thead><tbody>'+h+'</tbody></table></div>';
 $('lista-hist').innerHTML=h||'<div class="muted">Nenhum lançamento'+(de||ate?' neste período':'')+'.</div>';
}
function perHoje(){$('h-de').value=$('h-ate').value=ymd(new Date());hist()}
function perTodos(){$('h-de').value=$('h-ate').value='';hist()}
function eok(e){return !e.status||e.status==='ok'}
function stTag(e){return e.status==='pendente'?'<span class="sm pend">aguardando aprovação</span>':e.status==='recusada'?'<span class="sm rec">recusada</span>':''}
function decidir(id,a){api('POST','entrega/'+id+'/'+(a?'aprovar':'recusar')).then(function(){msg(a?'Aceita':'Recusada');carregar()})}
function por(x){if(x.criado_por==null||x.criado_por===x.funcionario_id)return '';return ' · lançado por '+esc(x.criado_por===0?'Administrador':nomeF(x.criado_por))}
function fecharMes(){if(!confirm('Fechar o mês agora? Os lançamentos serão limpos e os saldos continuam.'))return;api('POST','fechar').then(function(){msg('Mês fechado');carregar()})}
function apagarTudo(){var t=prompt('Isso apaga TODOS os lançamentos, fechamentos e saldos. Digite APAGAR para confirmar.');if(t===null)return;if(t.trim().toUpperCase()!=='APAGAR')return alert('Nada foi apagado');api('POST','apagar-tudo',{confirmar:'APAGAR'}).then(function(){msg('Tudo apagado');carregar()})}
function ymd(d){d=new Date(d);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function abrirCal(el){try{el.showPicker&&el.showPicker()}catch(e){}}
function diaHoje(){$('c-dia').value=ymd(new Date());listaCambio()}
function diaTodos(){$('c-dia').value='';listaCambio()}
function listaCambio(){
 var dia=$('c-dia').value,f=D.me.fid,u=0,r=0,n=0,h='',ex=pode('p_excluir');
 var L=[];D.cambios.forEach(function(c){if(f&&c.funcionario_id!==f)return;if(dia&&ymd(c.criado)!==dia)return;L.push({k:'c',x:c})});
 D.entregas.forEach(function(e){if(f&&e.funcionario_id!==f)return;if(dia&&ymd(e.criado)!==dia)return;L.push({k:'e',x:e})});
 L.sort(function(a,b){return a.x.criado<b.x.criado?1:-1});
 L.forEach(function(i){var c=i.x;n++;
  if(i.k==='c'){u+=c.usd;r+=c.reais;h+='<tr><td class="nm">'+esc(c.cliente||'Sem nome')+(c.chave?'<span class="sm ch">'+esc(c.chave)+'</span>':'')+'</td><td class="n">'+F4.format(c.cotacao)+'</td><td class="n">'+F2.format(c.usd)+'</td><td class="n">'+F2.format(c.reais)+'</td>'+(ex?'<td class="x"><button class="del" onclick="delC('+c.id+')" aria-label="Excluir">✕</button></td>':'')+'</tr>'}
  else{if(eok(c))u-=c.usd;h+='<tr'+(eok(c)?'':' class="dim"')+'><td class="nm ent">'+(c.tipo==='saida'?'Saída':'Saída')+(c.obs&&c.obs.toUpperCase()!=='ENTREGOU AO DONO'?'<span class="sm">'+esc(c.obs)+'</span>':'')+stTag(c)+'</td><td class="n"></td><td class="n ent">−'+F2.format(c.usd)+'</td><td class="n"></td>'+(ex?'<td class="x"><button class="del" onclick="delE('+c.id+')" aria-label="Excluir">✕</button></td>':'')+'</tr>'}});
 if(h)h='<div class="tw"><table class="tbl"><thead><tr><th>Nome</th><th class="n">Taxa</th><th class="n">Dólar</th><th class="n">Reais</th>'+(ex?'<th class="x"></th>':'')+'</tr></thead><tbody>'+h+'</tbody><tfoot><tr><td>Total</td><td></td><td class="n">'+F2.format(u)+'</td><td class="n">'+F2.format(r)+'</td>'+(ex?'<td></td>':'')+'</tr></tfoot></table></div>';
 $('c-tot').innerHTML='<div class="stat"><span>Total em dólar</span><b>'+usd(u)+'</b></div><div class="stat"><span>Total em reais</span><b>'+brl(r)+'</b></div><div class="stat"><span>Lançamentos</span><b>'+n+'</b></div>';
 $('c-titulo').textContent='Meus lançamentos'+(dia?' em '+dia.split('-').reverse().join('/'):' (todas as datas)');
 $('c-lista').innerHTML=h||'<div class="muted">Nenhum lançamento'+(dia?' nesta data':'')+'.</div>';
}
function calc(){var u=num($('c-usd').value);if(MODO==='sai'){$('c-total').innerHTML='<small>Saída em dólar</small>−'+usd(u);return}var r=Math.round(num($('c-cot').value)*u*100)/100;$('c-total').innerHTML='<small>Total em reais</small>'+brl(r)}
var MODO='ent';
function modo(m){MODO=m;var s=m==='sai';$('m-ent').classList.toggle('on',!s);$('m-sai').classList.toggle('on',s);$('c-cot-box').style.display=s?'none':'';$('c-chave-box').style.display=s?'none':'';$('c-row').classList.toggle('sai',s);$('c-total').classList.toggle('sai',s);$('c-cli-l').textContent=s?'Motivo':'Cliente *';$('c-cli').placeholder=s?'Ex: pagamento, despesa':'Nome';$('c-btn').textContent=s?'Salvar saída':'Salvar lançamento';calc()}
function salvarCambio(ev){ev.preventDefault();var f=D.me.fid,cot=num($('c-cot').value),u=num($('c-usd').value);if(!f)return alert('Escolha o funcionário');if(MODO==='sai'){if(u<=0)return alert('Informe o valor da saída em dólar');return api('POST','saida',{funcionario_id:parseInt(f),usd:u,obs:$('c-cli').value.trim()}).then(function(){$('c-cli').value='';$('c-usd').value='';msg('Saída salva');carregar()})}if(!$('c-cli').value.trim()){$('c-cli').focus();return alert('Informe o nome do cliente')}if(cot<=0){$('c-cot').focus();return alert('Informe a taxa')}if(u<=0){$('c-usd').focus();return alert('Informe o valor em dólar')};api('POST','cambio',{funcionario_id:parseInt(f),cliente:$('c-cli').value.trim(),chave:$('c-chave').value.trim(),cotacao:cot,usd:u}).then(function(){$('c-cli').value='';$('c-chave').value='';$('c-usd').value='';msg('Salvo');carregar()})}
function permsForm(){var h='';PERMS.forEach(function(p){h+='<label class="ck"><input type="checkbox" id="f-'+p[0]+'">'+p[1]+'</label>'});$('f-perms').innerHTML=h}
function limparFunc(){$('f-id').value='';$('f-nome').value='';$('f-user').value='';$('f-senha').value='';PERMS.forEach(function(p){$('f-'+p[0]).checked=p[0]==='p_cambio'});$('f-titulo').textContent='Novo funcionário';$('f-cancel').style.display='none';$('f-senha').placeholder='Senha de acesso'}
function editFunc(id){var f;D.funcionarios.forEach(function(x){if(x.id===id)f=x});if(!f)return;$('f-id').value=f.id;$('f-nome').value=f.nome;$('f-user').value=f.usuario||'';$('f-senha').value='';$('f-senha').placeholder='Deixe vazio para manter a senha';PERMS.forEach(function(p){$('f-'+p[0]).checked=!!f[p[0]]});$('f-titulo').textContent='Editar '+f.nome;$('f-cancel').style.display='';window.scrollTo(0,0)}
function salvarFunc(ev){ev.preventDefault();var b={nome:$('f-nome').value.trim(),usuario:$('f-user').value.trim().toLowerCase(),senha:$('f-senha').value};if(!b.nome)return alert('Informe o nome');PERMS.forEach(function(p){b[p[0]]=$('f-'+p[0]).checked?1:0});var id=$('f-id').value;api(id?'PUT':'POST','funcionario'+(id?'/'+id:''),b).then(function(){msg(id?'Funcionário atualizado':'Funcionário cadastrado');limparFunc();carregar()})}
function entrarComo(id){api('POST','entrar-como/'+id).then(function(){location.href='/'})}
function abrirSenha(obr){$('sx').style.display='flex';$('sx-t').textContent=obr?'Crie sua senha':'Trocar senha';$('sx-m').textContent=obr?'É o seu primeiro acesso. Crie uma senha nova para continuar.':'Digite a senha nova duas vezes.';$('sx-c').style.display=obr?'none':'';$('sx-1').value=$('sx-2').value='';$('sx-1').focus()}
function fecharSenha(){$('sx').style.display='none'}
function salvarSenha(ev){ev.preventDefault();var a=$('sx-1').value,b=$('sx-2').value;if(a.length<4)return alert('A senha precisa ter pelo menos 4 caracteres');if(a!==b)return alert('As duas senhas não são iguais');api('POST','minha-senha',{senha:a}).then(function(){$('sx').style.display='none';msg('Senha trocada');carregar()})}
function delFunc(id){if(confirm('Excluir este funcionário?'))api('DELETE','funcionario/'+id).then(carregar)}
function delC(id){if(confirm('Excluir este lançamento?'))api('DELETE','cambio/'+id).then(carregar)}
function delE(id){if(confirm('Excluir esta saída?'))api('DELETE','entrega/'+id).then(carregar)}
var POLL=0;function atualizar(){if(document.hidden||POLL)return;POLL=1;pegaDados(false).then(function(j){if(j&&!j.erro){var c=D.cotacao;D=j;if(c)D.cotacao=c;render()}}).catch(function(){}).then(function(){POLL=0})}
setInterval(atualizar,5000);
var COTX=null;var CP=0;function atCot(){if(document.hidden||CP)return;CP=1;fetch('/cotacao',{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){if(j&&(j.dolar||j.usdt)){var o=COTX||{};COTX={dolar:j.dolar||o.dolar,usdt:j.usdt||o.usdt};D.cotacao=COTX;pintaCot()}}).catch(function(){}).then(function(){CP=0})}
setInterval(atCot,2000);atCot();document.addEventListener('visibilitychange',function(){if(!document.hidden)atualizar()});window.addEventListener('focus',atualizar);
permsForm();limparFunc();$('c-dia').value=ymd(new Date());$('h-de').value=$('h-ate').value=ymd(new Date());carregar();
`;

const APP = HEAD
 + '<div class="cot" id="cot"><span class="q"><span class="lb">Dólar</span><span class="r"><b>R$ …</b></span></span><span class="q"><span class="lb">USDT</span><span class="r"><b>R$ …</b></span></span></div><div class="banner" id="banner" style="display:none"></div><header><div class="tt"><h1>JR <span>Intermediações</span><small>' + VERSION + '</small></h1><div class="tag">Import &amp; Export</div></div><div class="who" id="who"></div></header>'
 + '<nav><button class="on" data-t="saldos" onclick="tab(\'saldos\')">Saldos</button><button data-t="cambio" onclick="tab(\'cambio\')">Novo lançamento</button><button data-t="hist" onclick="tab(\'hist\')">Por funcionário</button><button data-t="func" onclick="tab(\'func\')">Funcionários</button><button data-t="reais" onclick="tab(\'reais\')">Reais</button><button data-t="fech" onclick="tab(\'fech\')">Fechamento</button><button data-t="busca" onclick="tab(\'busca\');setTimeout(function(){$(\'q\').focus()},50)">Buscar</button></nav>'
 + '<main>'
 + '<section id="t-saldos" class="on"><div class="card aprov" id="aprov" style="display:none"><div class="h">Aguardando aprovação</div><div id="aprov-lista"></div></div><div class="grid" id="resumo"></div><div class="card"><div class="h">Saldo de cada funcionário</div><div id="lista-saldos"></div></div></section>'
 + '<section id="t-cambio"><div class="filtro"><input type="date" id="c-dia" onchange="listaCambio()" onclick="abrirCal(this)"><button type="button" class="btn sm ghost" onclick="diaHoje()">Hoje</button><button type="button" class="btn sm ghost" onclick="diaTodos()">Todos</button></div><div class="disp" id="c-disp"></div><div class="grid t3" id="c-tot"></div><form class="card cf" onsubmit="salvarCambio(event)"><div class="cf-top"><div class="seg"><button type="button" id="m-ent" class="on" onclick="modo(\'ent\')">Entrada</button><button type="button" id="m-sai" class="sai" onclick="modo(\'sai\')">Saída</button></div><span class="cf-dt" id="c-data"></span></div><div id="c-func-box"><select id="c-func" onchange="listaCambio()" aria-label="Funcionário"></select></div><div class="cf-row c4" id="c-row"><div><label for="c-cli" id="c-cli-l">Cliente *</label><input id="c-cli" placeholder="Nome"></div><div id="c-chave-box"><label for="c-chave">Chave</label><input id="c-chave" placeholder="Chave Pix" autocapitalize="none" spellcheck="false"></div><div id="c-cot-box"><label for="c-cot">Taxa *</label><input id="c-cot" inputmode="decimal" placeholder="5,20" oninput="calc()"></div><div><label for="c-usd">Dólar *</label><input id="c-usd" inputmode="decimal" placeholder="100" oninput="calc()"></div></div><div class="cf-bot"><div class="cf-tot" id="c-total"></div><button class="btn" id="c-btn">Salvar lançamento</button></div></form><div class="card"><div class="h" id="c-titulo">Lançamentos</div><div id="c-lista"></div></div></section>'
 + '<section id="t-hist"><div class="chips" id="h-chips"></div><div class="per"><label for="h-de">De</label><input type="date" id="h-de" onchange="hist()" onclick="abrirCal(this)"><label for="h-ate">Até</label><input type="date" id="h-ate" onchange="hist()" onclick="abrirCal(this)"><div class="per-b"><button type="button" class="btn sm ghost" onclick="perHoje()">Hoje</button><button type="button" class="btn sm ghost" onclick="perTodos()">Todos</button></div></div><div class="grid" id="h-resumo" style="margin-top:10px"></div><div class="card"><div id="lista-hist"></div></div></section><section id="t-busca"><div class="card"><div class="bq"><input id="q" type="search" placeholder="Buscar por nome, chave ou valor" oninput="buscar()" autocomplete="off" spellcheck="false"><button type="button" class="btn sm ghost" onclick="$(\'q\').value=\'\';buscar();$(\'q\').focus()">Limpar</button></div><div class="muted" id="q-info" style="margin-top:8px">Digite pelo menos 2 letras ou números. A busca vale para os lançamentos, as saídas e os reais desde o último fechamento.</div><div id="q-res" style="margin-top:8px"></div></div></section><section id="t-reais"><form class="card cf" id="rs-box" onsubmit="salvarReais(event)"><div class="cf-top"><div class="seg"><button type="button" id="r-add" class="on" onclick="modoR(0)">Colocar reais</button><button type="button" id="r-sub" class="sai" onclick="modoR(1)">Retirar reais</button></div></div><div class="cf-row sai"><div><label for="r-obs">Nome</label><input id="r-obs" placeholder="Nome"></div><div><label for="r-val">Valor R$</label><input id="r-val" inputmode="decimal" placeholder="1.000"></div></div><div class="cf-bot"><div class="cf-tot" id="r-tot"><small>Reais disponíveis</small><span id="r-disp"></span></div><button class="btn" id="r-btn">Salvar</button></div></form><div class="card" id="rx-box"><div class="h">Extrato de reais</div><div id="rx-lista"></div></div></section><section id="t-fech"><div class="card"><div class="h">Fechar o mês</div><div class="muted">Guarda um resumo do período, limpa os lançamentos e mantém o saldo de cada funcionário para o próximo mês.</div><button class="btn" onclick="fecharMes()">Fechar mês</button></div><div class="card"><div class="h">Fechamentos anteriores</div><div id="lista-fech"></div></div><div class="card danger-box"><div class="h">Apagar tudo</div><div class="muted">Apaga todos os lançamentos, saídas e fechamentos e zera todos os saldos. Os funcionários e os acessos continuam. Não dá para desfazer.</div><button class="btn danger" onclick="apagarTudo()">Apagar tudo</button></div></section>'
 + '<section id="t-func"><form class="card" onsubmit="salvarFunc(event)"><div class="h" id="f-titulo">Novo funcionário</div><input type="hidden" id="f-id"><label>Nome</label><input id="f-nome" placeholder="Nome"><label>Usuário (para entrar no sistema)</label><input id="f-user" autocapitalize="none" placeholder="Deixe vazio se não vai entrar no sistema"><label>Senha</label><input id="f-senha" type="password" autocomplete="new-password"><label>Permissões</label><div id="f-perms"></div><button class="btn">Salvar funcionário</button><button type="button" class="btn ghost" id="f-cancel" onclick="limparFunc()">Cancelar</button></form><div class="card" id="lista-func"></div></section>'
 + '</main>' + SIGN + '<div class="sx" id="sx" style="display:none"><form class="card" onsubmit="salvarSenha(event)"><div class="h" id="sx-t">Trocar senha</div><div class="muted" id="sx-m"></div><label for="sx-1">Senha nova</label><input type="password" id="sx-1" autocomplete="new-password"><label for="sx-2">Repita a senha nova</label><input type="password" id="sx-2" autocomplete="new-password"><button class="btn">Salvar senha</button><button type="button" class="btn ghost" id="sx-c" onclick="fecharSenha()">Cancelar</button></form></div>' + '<div class="msg" id="msg"></div><script>' + APP_JS + '</script></body></html>';

// ---------- banco ----------
const SCHEMA = 50;
let ready = false;
async function init(env) {
  if (ready) return;
  try {
    const r = await env.DB.prepare("SELECT v FROM meta WHERE k='schema'").first();
    if (r && Number(r.v) >= SCHEMA) { ready = true; return; }
  } catch (e) {}
  await env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS funcionarios (id INTEGER PRIMARY KEY AUTOINCREMENT, nome TEXT NOT NULL, usuario TEXT UNIQUE, senha_hash TEXT, salt TEXT, admin INTEGER DEFAULT 0, p_cambio INTEGER DEFAULT 1, p_entrega INTEGER DEFAULT 0, p_excluir INTEGER DEFAULT 0, p_ver_todos INTEGER DEFAULT 0, saldo_inicial REAL DEFAULT 0, criado TEXT NOT NULL)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS cambios (id INTEGER PRIMARY KEY AUTOINCREMENT, funcionario_id INTEGER NOT NULL, cliente TEXT, cotacao REAL NOT NULL, usd REAL NOT NULL, reais REAL NOT NULL, criado_por INTEGER, criado TEXT NOT NULL)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS entregas (id INTEGER PRIMARY KEY AUTOINCREMENT, funcionario_id INTEGER NOT NULL, usd REAL NOT NULL, obs TEXT, criado_por INTEGER, criado TEXT NOT NULL)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS reais_mov (id INTEGER PRIMARY KEY AUTOINCREMENT, funcionario_id INTEGER NOT NULL, valor REAL NOT NULL, obs TEXT, criado_por INTEGER, criado TEXT NOT NULL)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS fechamentos (id INTEGER PRIMARY KEY AUTOINCREMENT, resumo TEXT NOT NULL, criado_por INTEGER, criado TEXT NOT NULL)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS sessoes (token TEXT PRIMARY KEY, funcionario_id INTEGER NOT NULL, expira TEXT NOT NULL)'),
  ]);
  try { await env.DB.prepare("ALTER TABLE entregas ADD COLUMN tipo TEXT DEFAULT 'entrega'").run(); } catch (e) {}
  try { await env.DB.prepare("ALTER TABLE entregas ADD COLUMN status TEXT DEFAULT 'ok'").run(); } catch (e) {}
  try { await env.DB.prepare("ALTER TABLE funcionarios ADD COLUMN trocar_senha INTEGER DEFAULT 1").run(); } catch (e) {}
  try { await env.DB.prepare("ALTER TABLE cambios ADD COLUMN chave TEXT").run(); } catch (e) {}
  try { await env.DB.prepare("ALTER TABLE funcionarios ADD COLUMN saldo_inicial_brl REAL DEFAULT 0").run(); } catch (e) {}
  await env.DB.batch([
    env.DB.prepare('CREATE INDEX IF NOT EXISTS ix_cambios_func ON cambios(funcionario_id)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS ix_cambios_criado ON cambios(criado)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS ix_entregas_func ON entregas(funcionario_id)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS ix_reais_criado ON reais_mov(criado)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS ix_sessoes_func ON sessoes(funcionario_id)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)'),
    env.DB.prepare("INSERT OR REPLACE INTO meta (k, v) VALUES ('schema', ?)").bind(String(SCHEMA)),
  ]);
  ready = true;
}

// ---------- segurança ----------
const hex = (b) => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const rand = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
async function hashSenha(senha, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100000 }, key, 256);
  return hex(bits);
}
function igual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
const MASTER = { id: 0, nome: 'Administrador', admin: 1, p_cambio: 1, p_entrega: 1, p_excluir: 1, p_ver_todos: 1 };

async function usuarioAtual(req, env) {
  const m = (req.headers.get('cookie') || '').match(/(?:^|;\s*)jp=([a-f0-9]{64})/);
  if (!m) return null;
  const r = await env.DB.prepare('SELECT s.funcionario_id AS sid, s.expira, f.id, f.nome, f.admin, f.p_cambio, f.p_entrega, f.p_excluir, f.p_ver_todos, f.trocar_senha FROM sessoes s LEFT JOIN funcionarios f ON f.id = s.funcionario_id AND f.usuario IS NOT NULL WHERE s.token=?').bind(m[1]).first();
  if (!r || r.expira < new Date().toISOString()) return null;
  if (r.sid === 0) return MASTER;
  if (r.id == null) return null;
  return { id: r.id, nome: r.nome, admin: r.admin, p_cambio: r.p_cambio, p_entrega: r.p_entrega, p_excluir: r.p_excluir, p_ver_todos: r.p_ver_todos, trocar_senha: r.trocar_senha };
}

const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const ETAGS = new Map();
async function etagDe(t) { if (!ETAGS.has(t)) ETAGS.set(t, '"' + hex(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(t))) + '"'); return ETAGS.get(t); }
const html = (h) => new Response(h, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
async function pagina(req, h) {
  const tag = await etagDe(h);
  const hd = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'private, no-cache', etag: tag };
  if (req.headers.get('if-none-match') === tag) return new Response(null, { status: 304, headers: hd });
  return new Response(h, { headers: hd });
}
const r2 = (n) => Math.round(n * 100) / 100;
const vt = (u) => u.admin || u.p_ver_todos;
const masterUser = (env) => String(env.USER || 'admin').trim().toLowerCase();

// ---------- API ----------
let COT = { v: null, t: 0, com: null, usdt: null }, COT_BAD = {}, COT_ERR = {}, YPREV = null;
async function cotacao() {
  if (COT.v && Date.now() - COT.t < 2000) return COT;
  const tm = (ms) => new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms));
  const UA = { 'user-agent': 'Mozilla/5.0 (compatible; JR-Intermediacoes/1.0)', accept: 'application/json' };
  const fontes = [
    ['stooq', async () => {
      const r = await fetch('https://stooq.com/q/l/?s=usdbrl&f=sd2t2ohlc&h&e=csv', { headers: UA });
      if (!r.ok) throw new Error('http ' + r.status);
      const ln = (await r.text()).trim().split(/\r?\n/);
      const c = ln[1].split(','); // Symbol,Date,Time,Open,High,Low,Close
      const v = Number(c[6]), o = Number(c[3]);
      if (!(v > 0)) throw new Error('sem preço');
      const at = new Date(c[1] + 'T' + c[2] + 'Z');
      return { v, p: o ? (v / o - 1) * 100 : null, at: isNaN(at) ? new Date().toISOString() : at.toISOString() };
    }],
    ['yahoo', async () => {
      let r = await fetch('https://query1.finance.yahoo.com/v8/finance/chart/BRL=X?interval=1m&range=1d', { headers: UA });
      if (!r.ok) r = await fetch('https://query2.finance.yahoo.com/v8/finance/chart/BRL=X?interval=1m&range=1d', { headers: UA });
      if (!r.ok) throw new Error('http ' + r.status);
      const res = (await r.json()).chart.result[0], m = res.meta;
      let v = Number(m.regularMarketPrice), t = Number(m.regularMarketTime) || 0;
      const ts = res.timestamp || [], cl = (res.indicators && res.indicators.quote && res.indicators.quote[0] && res.indicators.quote[0].close) || [];
      for (let i = ts.length - 1; i >= 0; i--) { if (cl[i] > 0) { if (ts[i] > t) { t = ts[i]; v = Number(cl[i]); } break; } }
      const pc = Number(m.chartPreviousClose || m.previousClose);
      return { v, p: pc ? (v / pc - 1) * 100 : null, at: new Date((t || Date.now() / 1000) * 1000).toISOString() };
    }],
    ['awesome', async () => {
      const r = await fetch('https://economia.awesomeapi.com.br/json/last/USD-BRL', { headers: UA });
      if (!r.ok) throw new Error('http ' + r.status);
      const q = (await r.json()).USDBRL;
      return { v: Number(q.bid), p: Number(q.pctChange), at: new Date(Number(q.timestamp) * 1000).toISOString() };
    }],
    ['binance', async () => {
      const r = await fetch('https://api.binance.com/api/v3/ticker/24hr?symbol=USDTBRL', { headers: UA });
      if (!r.ok) throw new Error('http ' + r.status);
      const q = await r.json();
      return { v: Number(q.lastPrice), p: Number(q.priceChangePercent), at: new Date(Number(q.closeTime) || Date.now()).toISOString() };
    }],
    ['mercadobitcoin', async () => {
      const r = await fetch('https://www.mercadobitcoin.net/api/USDT/ticker/', { headers: UA });
      if (!r.ok) throw new Error('http ' + r.status);
      const t = (await r.json()).ticker;
      return { v: Number(t.last), p: Number(t.open) ? (Number(t.last) / Number(t.open) - 1) * 100 : null, at: new Date(Number(t.date) * 1000 || Date.now()).toISOString() };
    }],
    ['binance-vision', async () => {
      const r = await fetch('https://data-api.binance.vision/api/v3/ticker/24hr?symbol=USDTBRL', { headers: UA });
      if (!r.ok) throw new Error('http ' + r.status);
      const q = await r.json();
      return { v: Number(q.lastPrice), p: Number(q.priceChangePercent), at: new Date(Number(q.closeTime) || Date.now()).toISOString() };
    }],
    ['mb-v4', async () => {
      const r = await fetch('https://api.mercadobitcoin.net/api/v4/tickers?symbols=USDT-BRL', { headers: UA });
      if (!r.ok) throw new Error('http ' + r.status);
      const t = (await r.json())[0];
      return { v: Number(t.last), p: Number(t.open) ? (Number(t.last) / Number(t.open) - 1) * 100 : null, at: new Date(Number(t.date) * 1000 || Date.now()).toISOString() };
    }],
    ['coinbase', async () => {
      const r = await fetch('https://api.coinbase.com/v2/prices/USDT-BRL/spot', { headers: UA });
      if (!r.ok) throw new Error('http ' + r.status);
      return { v: Number((await r.json()).data.amount), p: null, at: new Date().toISOString() };
    }],
    ['coinbase-fx', async () => {
      const r = await fetch('https://api.coinbase.com/v2/exchange-rates?currency=USD', { headers: UA });
      if (!r.ok) throw new Error('http ' + r.status);
      return { v: Number((await r.json()).data.rates.BRL), p: null, at: new Date().toISOString() };
    }],
    ['er-api', async () => {
      const r = await fetch('https://open.er-api.com/v6/latest/USD', { headers: UA });
      const j = await r.json();
      return { v: Number(j.rates.BRL), p: null, at: new Date().toISOString() };
    }],
  ];
  const tentaCom = async () => {
    let velho = null;
    for (const nome of ['coinbase-fx', 'yahoo', 'awesome', 'er-api']) { const fn = (fontes.find(f => f[0] === nome) || [])[1]; if (!fn) continue;
      if (COT_BAD[nome] && Date.now() - COT_BAD[nome] < (/http 4(03|51)/.test(COT_ERR[nome] || '') ? 900000 : 60000)) continue;
      try {
        const q = await Promise.race([fn(), tm(nome === 'stooq' ? 5000 : 2500)]);
        if (!(q && q.v > 0)) throw new Error('vazio');
        if ((nome === 'yahoo' || nome === 'awesome') && Date.now() - new Date(q.at).getTime() > 10 * 60000) { if (!velho) velho = { ...q, src: nome }; continue; }
        if (q.p == null && velho && velho.p != null) YPREV = { pc: velho.v / (1 + velho.p / 100), t: Date.now() };
        if (q.p == null && (!YPREV || Date.now() - YPREV.t > 600000)) {
          try { const y = await Promise.race([fontes.find(f => f[0] === 'yahoo')[1](), tm(2500)]); if (y && y.v > 0 && y.p != null) YPREV = { pc: y.v / (1 + y.p / 100), t: Date.now() }; } catch (e) {}
        }
        if (q.p == null && YPREV) q.p = (q.v / YPREV.pc - 1) * 100;
        return { ...q, src: nome };
      } catch (e) { COT_BAD[nome] = Date.now(); COT_ERR[nome] = String(e && e.message || e); }
    }
    return velho;
  };
  const tenta = async (nomes) => {
    for (const nome of nomes) { const fn = (fontes.find(f => f[0] === nome) || [])[1]; if (!fn) continue;
      if (COT_BAD[nome] && Date.now() - COT_BAD[nome] < (/http 4(03|51)/.test(COT_ERR[nome] || '') ? 900000 : 60000)) continue;
      try { const q = await Promise.race([fn(), tm(nome === 'stooq' ? 5000 : 2500)]); if (q && q.v > 0) return { ...q, src: nome }; throw new Error('vazio'); } catch (e) { COT_BAD[nome] = Date.now(); COT_ERR[nome] = String(e && e.message || e); }
    }
    return null;
  };
  const [com, usdt] = await Promise.all([tentaCom(), tenta(['mb-v4', 'coinbase', 'binance-vision', 'mercadobitcoin', 'binance'])]);
  if (com) { com.fechado = (com.src === 'yahoo' || com.src === 'awesome') && Date.now() - new Date(com.at).getTime() > 10 * 60000; COT.com = com; }
  if (usdt) COT.usdt = usdt;
  COT.t = Date.now(); COT.v = (COT.com || COT.usdt || {}).v || null;
  return COT;
}

async function meuFid(env, me) {
  if (me.id) return me.id;
  let r = await env.DB.prepare("SELECT id FROM funcionarios WHERE admin=1 ORDER BY id LIMIT 1").first();
  if (!r) {
    await env.DB.prepare("INSERT INTO funcionarios (nome, usuario, admin, p_cambio, p_entrega, p_excluir, p_ver_todos, criado) VALUES ('ADMINISTRADOR', NULL, 1, 1, 1, 1, 1, ?)").bind(new Date().toISOString()).run();
    r = await env.DB.prepare("SELECT id FROM funcionarios WHERE usuario IS NULL AND nome='ADMINISTRADOR' ORDER BY id LIMIT 1").first();
  }
  return r.id;
}

async function api(req, env, path, me) {
  if (me.trocar_senha && path !== 'dados' && path !== 'minha-senha') return json({ erro: 'Troque sua senha primeiro' }, 403);
  if (req.method === 'POST' && path === 'minha-senha') {
    if (!me.id) return json({ erro: 'A senha do administrador principal é trocada no Cloudflare' });
    const b = await req.json().catch(() => ({}));
    const senha = String(b.senha || '');
    if (senha.length < 4) return json({ erro: 'A senha precisa ter pelo menos 4 caracteres' });
    const salt = rand(16);
    await env.DB.prepare('UPDATE funcionarios SET senha_hash=?, salt=?, trocar_senha=0 WHERE id=?').bind(await hashSenha(senha, salt), salt, me.id).run();
    return json({ ok: true });
  }
  const now = new Date().toISOString();
  const m = req.method;
  const negado = () => json({ erro: 'Você não tem permissão para isso' }, 403);

  if (m === 'GET' && path === 'dados') {
    const myf = await meuFid(env, me);
    const todosV = vt(me), id = Number(me.id) || 0;
    const so = todosV ? '' : ' WHERE f.id=' + id;
    const so2 = todosV ? '' : ' WHERE funcionario_id=' + id;
    const q = [
      env.DB.prepare(`SELECT f.id, f.nome, ${me.admin ? 'f.usuario, f.admin, f.p_cambio, f.p_entrega, f.p_excluir, f.p_ver_todos,' : ''} f.saldo_inicial,
        f.saldo_inicial + COALESCE(c.usd,0) - COALESCE(e.usd,0) AS saldo, COALESCE(c.reais,0) AS reais, COALESCE(c.n,0) AS qtd
        FROM funcionarios f
        LEFT JOIN (SELECT funcionario_id, SUM(usd) usd, SUM(reais) reais, COUNT(*) n FROM cambios GROUP BY funcionario_id) c ON c.funcionario_id = f.id
        LEFT JOIN (SELECT funcionario_id, SUM(usd) usd FROM entregas WHERE COALESCE(status,'ok')='ok' GROUP BY funcionario_id) e ON e.funcionario_id = f.id
        ${so} ORDER BY f.nome`),
      env.DB.prepare('SELECT * FROM cambios' + so2 + ' ORDER BY criado DESC'),
      env.DB.prepare('SELECT * FROM entregas' + so2 + ' ORDER BY criado DESC'),
    ];
    if (me.admin) q.push(
      env.DB.prepare('SELECT * FROM reais_mov ORDER BY criado DESC'),
      env.DB.prepare('SELECT COALESCE((SELECT SUM(valor) FROM reais_mov),0) - COALESCE((SELECT SUM(reais) FROM cambios),0) AS v'),
      env.DB.prepare('SELECT * FROM fechamentos ORDER BY criado DESC LIMIT 60'));
    const res = (await env.DB.batch(q)).map(x => (x && x.results) || []);
    const como = /(?:^|;\s*)jpa=[a-f0-9]{64}/.test(req.headers.get('cookie') || '');
    const corpo = JSON.stringify({ me: { ...me, fid: myf }, como,
      funcionarios: res[0].map(x => ({ ...x, saldo: r2(x.saldo) })),
      reais_disp: me.admin ? r2((res[4][0] || {}).v || 0) : null, creditos: me.admin ? res[3] : [],
      cambios: res[1], entregas: res[2], fechamentos: me.admin ? res[5] : [] });
    const tag = '"' + hex(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(corpo))) + '"';
    if (req.headers.get('if-none-match') === tag) return new Response(null, { status: 304, headers: { etag: tag, 'cache-control': 'no-cache' } });
    return new Response(corpo, { headers: { 'content-type': 'application/json', etag: tag, 'cache-control': 'no-cache' } });
  }

  const body = (m === 'POST' || m === 'PUT') ? await req.json().catch(() => ({})) : {};
  const alvo = async () => meuFid(env, me);

  if (m === 'POST' && path === 'cambio') {
    if (!(me.admin || me.p_cambio)) return negado();
    const fid = await alvo(), cot = Number(body.cotacao), u = Number(body.usd);
    if (!String(body.cliente || '').trim()) return json({ erro: 'Informe o nome do cliente' });
    if (!(cot > 0)) return json({ erro: 'Informe a taxa' });
    if (!(u > 0)) return json({ erro: 'Informe o valor em dólar' });
    if (!fid) return json({ erro: 'Dados inválidos' });
    if (!await env.DB.prepare('SELECT id FROM funcionarios WHERE id=?').bind(fid).first()) return json({ erro: 'Funcionário não encontrado' });
    await env.DB.prepare('INSERT INTO cambios (funcionario_id, cliente, chave, cotacao, usd, reais, criado_por, criado) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(fid, String(body.cliente || '').trim().toUpperCase(), String(body.chave || '').trim().slice(0, 120), cot, r2(u), r2(u * cot), me.id, now).run();
    return json({ ok: true });
  }
  if (m === 'POST' && path === 'entrega') {
    if (!(me.admin || me.p_entrega)) return negado();
    const fid = await alvo(), u = Number(body.usd);
    if (!fid || !(u > 0)) return json({ erro: 'Dados inválidos' });
    if (!await env.DB.prepare('SELECT id FROM funcionarios WHERE id=?').bind(fid).first()) return json({ erro: 'Funcionário não encontrado' });
    await env.DB.prepare('INSERT INTO entregas (funcionario_id, usd, obs, criado_por, criado) VALUES (?, ?, ?, ?, ?)')
      .bind(fid, r2(u), String(body.obs || '').trim().toUpperCase(), me.id, now).run();
    return json({ ok: true });
  }

  if (m === 'POST' && path === 'saida') {
    if (!(me.admin || me.p_cambio || me.p_entrega)) return negado();
    const fid = await alvo(), u = Number(body.usd);
    if (!fid || !(u > 0)) return json({ erro: 'Dados inválidos' });
    if (!await env.DB.prepare('SELECT id FROM funcionarios WHERE id=?').bind(fid).first()) return json({ erro: 'Funcionário não encontrado' });
    await env.DB.prepare("INSERT INTO entregas (funcionario_id, usd, obs, tipo, status, criado_por, criado) VALUES (?, ?, ?, 'saida', ?, ?, ?)")
      .bind(fid, r2(u), String(body.obs || '').trim().toUpperCase(), me.admin ? 'ok' : 'pendente', me.id, now).run();
    return json({ ok: true });
  }

  if (m === 'POST' && path === 'reais') {
    if (!me.admin) return negado();
    const v = Number(body.valor);
    if (!String(body.obs || '').trim()) return json({ erro: 'Informe o nome' });
    if (!(v > 0)) return json({ erro: 'Informe o valor em reais' });
    await env.DB.prepare('INSERT INTO reais_mov (funcionario_id, valor, obs, criado_por, criado) VALUES (0, ?, ?, ?, ?)')
      .bind(r2(body.retirar ? -v : v), String(body.obs || '').trim().toUpperCase(), me.id, now).run();
    return json({ ok: true });
  }
  const dr = path.match(/^reais\/(\d+)$/);
  if (m === 'DELETE' && dr) {
    if (!me.admin) return negado();
    await env.DB.prepare('DELETE FROM reais_mov WHERE id=?').bind(parseInt(dr[1])).run();
    return json({ ok: true });
  }

  const ap = path.match(/^entrega\/(\d+)\/(aprovar|recusar)$/);
  if (m === 'POST' && ap) {
    if (!me.admin) return negado();
    await env.DB.prepare("UPDATE entregas SET status=? WHERE id=? AND status='pendente'").bind(ap[2] === 'aprovar' ? 'ok' : 'recusada', parseInt(ap[1])).run();
    return json({ ok: true });
  }

  const del = path.match(/^(cambio|entrega)\/(\d+)$/);
  if (m === 'DELETE' && del) {
    if (!(me.admin || me.p_excluir)) return negado();
    const tb = del[1] === 'cambio' ? 'cambios' : 'entregas';
    await env.DB.prepare('DELETE FROM ' + tb + ' WHERE id=?' + (vt(me) ? '' : ' AND funcionario_id=' + me.id)).bind(parseInt(del[2])).run();
    return json({ ok: true });
  }

  if (m === 'POST' && (path === 'fechar' || path === 'apagar-tudo')) {
    if (!me.admin) return negado();
    if (path === 'apagar-tudo') {
      if (body.confirmar !== 'APAGAR') return json({ erro: 'Confirmação inválida' });
      await env.DB.batch(['DELETE FROM cambios', 'DELETE FROM entregas', 'DELETE FROM fechamentos', 'DELETE FROM reais_mov', 'UPDATE funcionarios SET saldo_inicial=0, saldo_inicial_brl=0'].map(q => env.DB.prepare(q)));
      return json({ ok: true });
    }
    const fs = (await env.DB.prepare(`SELECT f.id, f.nome, f.saldo_inicial,
      COALESCE((SELECT SUM(usd) FROM cambios WHERE funcionario_id=f.id),0) AS usd,
      COALESCE((SELECT SUM(reais) FROM cambios WHERE funcionario_id=f.id),0) AS reais,
      COALESCE((SELECT SUM(usd) FROM entregas WHERE funcionario_id=f.id AND COALESCE(status,'ok')='ok'),0) AS entregue,
      (SELECT COUNT(*) FROM cambios WHERE funcionario_id=f.id) AS qtd FROM funcionarios f ORDER BY f.nome`).all()).results;
    const funcs = fs.map(x => ({ id: x.id, nome: x.nome, saldo_anterior: r2(x.saldo_inicial), usd: r2(x.usd), reais: r2(x.reais), entregue: r2(x.entregue), qtd: x.qtd, saldo: r2(x.saldo_inicial + x.usd - x.entregue) }));
    const poolF = await env.DB.prepare('SELECT COALESCE((SELECT SUM(valor) FROM reais_mov),0) - COALESCE((SELECT SUM(reais) FROM cambios),0) AS v').first();
    const soma = (k) => r2(funcs.reduce((a, x) => a + x[k], 0));
    const resumo = { reais_disp: r2(poolF.v), usd: soma('usd'), reais: soma('reais'), entregue: soma('entregue'), qtd: funcs.reduce((a, x) => a + x.qtd, 0), funcs };
    await env.DB.batch([
      env.DB.prepare('INSERT INTO fechamentos (resumo, criado_por, criado) VALUES (?, ?, ?)').bind(JSON.stringify(resumo), me.id, now),
      ...funcs.map(x => env.DB.prepare('UPDATE funcionarios SET saldo_inicial=? WHERE id=?').bind(x.saldo, x.id)),
      env.DB.prepare('DELETE FROM reais_mov'),
      env.DB.prepare("INSERT INTO reais_mov (funcionario_id, valor, obs, criado_por, criado) VALUES (0, ?, 'SALDO ANTERIOR', ?, ?)").bind(r2(poolF.v), me.id, now),
      env.DB.prepare('DELETE FROM cambios'), env.DB.prepare("DELETE FROM entregas WHERE COALESCE(status,'ok')<>'pendente'"),
    ]);
    return json({ ok: true });
  }

  const ec = path.match(/^entrar-como\/(\d+)$/);
  if (m === 'POST' && ec) {
    if (!me.admin) return negado();
    const id = parseInt(ec[1]);
    const f = await env.DB.prepare('SELECT id FROM funcionarios WHERE id=? AND usuario IS NOT NULL').bind(id).first();
    if (!f) return json({ erro: 'Esse funcionário não tem usuário para entrar' });
    const atual = ((req.headers.get('cookie') || '').match(/(?:^|;\s*)jp=([a-f0-9]{64})/) || [])[1];
    const tk = rand(32), exp = new Date(Date.now() + 864e5).toISOString();
    await env.DB.prepare('INSERT INTO sessoes (token, funcionario_id, expira) VALUES (?, ?, ?)').bind(tk, id, exp).run();
    const h = new Headers({ 'content-type': 'application/json' });
    h.append('set-cookie', 'jp=' + tk + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=86400');
    h.append('set-cookie', 'jpa=' + atual + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=86400');
    return new Response(JSON.stringify({ ok: true }), { headers: h });
  }

  // cadastro de funcionários — só administrador
  const fm = path.match(/^funcionario(?:\/(\d+))?$/);
  if (fm) {
    if (!me.admin) return negado();
    const id = fm[1] ? parseInt(fm[1]) : null;
    if (m === 'DELETE' && id) {
      if (id === me.id) return json({ erro: 'Você não pode excluir a si mesmo' });
      const n = await env.DB.prepare('SELECT (SELECT COUNT(*) FROM cambios WHERE funcionario_id=?1) + (SELECT COUNT(*) FROM entregas WHERE funcionario_id=?1) AS n').bind(id).first();
      const si = await env.DB.prepare('SELECT saldo_inicial FROM funcionarios WHERE id=?').bind(id).first();
      if (n.n > 0 || (si && si.saldo_inicial)) return json({ erro: 'Este funcionário tem saldo ou lançamentos. Zere o saldo antes de excluir.' });
      await env.DB.batch([env.DB.prepare('DELETE FROM sessoes WHERE funcionario_id=?').bind(id), env.DB.prepare('DELETE FROM funcionarios WHERE id=?').bind(id)]);
      return json({ ok: true });
    }
    if (m === 'POST' || (m === 'PUT' && id)) {
      const nome = String(body.nome || '').trim().toUpperCase();
      const usuario = String(body.usuario || '').trim().toLowerCase() || null;
      const senha = String(body.senha || '');
      const p = ['admin', 'p_cambio', 'p_entrega', 'p_excluir', 'p_ver_todos'].map(k => body[k] ? 1 : 0);
      if (!nome) return json({ erro: 'Informe o nome' });
      if (usuario === masterUser(env)) return json({ erro: 'Esse usuário é reservado para o administrador principal' });
      if (usuario && !/^[a-z0-9._-]{2,30}$/.test(usuario)) return json({ erro: 'Usuário: use só letras, números, ponto ou traço' });
      if (usuario) {
        const dup = await env.DB.prepare('SELECT id FROM funcionarios WHERE usuario=? AND id<>?').bind(usuario, id || 0).first();
        if (dup) return json({ erro: 'Esse usuário já existe' });
      }
      if (senha && senha.length < 4) return json({ erro: 'A senha precisa ter pelo menos 4 caracteres' });
      if (id === me.id && !p[0]) return json({ erro: 'Você não pode tirar o seu próprio acesso de administrador' });
      if (m === 'POST') {
        if (usuario && !senha) return json({ erro: 'Informe uma senha para o usuário' });
        const salt = rand(16), hash = usuario ? await hashSenha(senha, salt) : null;
        await env.DB.prepare('INSERT INTO funcionarios (nome, usuario, senha_hash, salt, admin, p_cambio, p_entrega, p_excluir, p_ver_todos, criado) VALUES (?,?,?,?,?,?,?,?,?,?)')
          .bind(nome, usuario, hash, salt, ...p, now).run();
      } else {
        const atual = await env.DB.prepare('SELECT senha_hash FROM funcionarios WHERE id=?').bind(id).first();
        if (!atual) return json({ erro: 'Funcionário não encontrado' });
        if (usuario && !senha && !atual.senha_hash) return json({ erro: 'Informe uma senha para o usuário' });
        const ops = [env.DB.prepare('UPDATE funcionarios SET nome=?, usuario=?, admin=?, p_cambio=?, p_entrega=?, p_excluir=?, p_ver_todos=? WHERE id=?').bind(nome, usuario, ...p, id)];
        if (senha) { const salt = rand(16); ops.push(env.DB.prepare('UPDATE funcionarios SET senha_hash=?, salt=?, trocar_senha=1 WHERE id=?').bind(await hashSenha(senha, salt), salt, id)); }
        if (!usuario) ops.push(env.DB.prepare('UPDATE funcionarios SET senha_hash=NULL WHERE id=?').bind(id));
        if (senha || !usuario) ops.push(env.DB.prepare('DELETE FROM sessoes WHERE funcionario_id=?').bind(id));
        await env.DB.batch(ops);
      }
      return json({ ok: true });
    }
  }
  return json({ erro: 'Não encontrado' }, 404);
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname !== '/cotacao') await init(env);

    if (url.pathname === '/login' && req.method === 'POST') {
      const f = await req.formData();
      const usuario = String(f.get('usuario') || '').trim().toLowerCase(), senha = String(f.get('senha') || '');
      let fid = null;
      const mp = String(env.PASSWORD || '').trim();
      if ((usuario === masterUser(env) || usuario === 'admin') && mp && igual(senha.trim(), mp)) fid = 0;
      if (fid === null && usuario) {
        const u = await env.DB.prepare('SELECT id, senha_hash, salt FROM funcionarios WHERE usuario=?').bind(usuario).first();
        if (u && u.senha_hash && igual(await hashSenha(senha, u.salt), u.senha_hash)) fid = u.id;
      }
      if (fid === null) return html(LOGIN(true));
      const tk = rand(32), exp = new Date(Date.now() + 30 * 864e5).toISOString();
      await env.DB.batch([
        env.DB.prepare('DELETE FROM sessoes WHERE expira < ?').bind(new Date().toISOString()),
        env.DB.prepare('INSERT INTO sessoes (token, funcionario_id, expira) VALUES (?, ?, ?)').bind(tk, fid, exp),
      ]);
      return new Response(null, { status: 302, headers: { location: '/', 'set-cookie': 'jp=' + tk + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000' } });
    }
    if (url.pathname === '/voltar') {
      const ck = req.headers.get('cookie') || '';
      const a = (ck.match(/(?:^|;\s*)jpa=([a-f0-9]{64})/) || [])[1];
      const b = (ck.match(/(?:^|;\s*)jp=([a-f0-9]{64})/) || [])[1];
      const h = new Headers({ location: '/' });
      if (b && a) await env.DB.prepare('DELETE FROM sessoes WHERE token=?').bind(b).run();
      h.append('set-cookie', 'jpa=; Path=/; Max-Age=0');
      if (a) h.append('set-cookie', 'jp=' + a + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000');
      return new Response(null, { status: 302, headers: h });
    }
    if (url.pathname === '/logout') {
      const m = (req.headers.get('cookie') || '').match(/(?:^|;\s*)jp=([a-f0-9]{64})/);
      if (m) await env.DB.prepare('DELETE FROM sessoes WHERE token=?').bind(m[1]).run();
      return new Response(null, { status: 302, headers: { location: '/', 'set-cookie': 'jp=; Path=/; Max-Age=0' } });
    }

    if (url.pathname === '/cotacao') {
      const dbg = url.searchParams.has('debug');
      const ck = new Request('https://cache.local/cotacao-v1');
      const cache = caches.default;
      if (!dbg) { const hit = await cache.match(ck); if (hit) return new Response(hit.body, { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } }); }
      const ct = await cotacao();
      const corpo = JSON.stringify(ct.v ? { dolar: ct.com, usdt: ct.usdt, ...(dbg ? { falhas: COT_ERR } : {}) } : { erro: 'indisponível', falhas: COT_ERR });
      if (ct.v && !dbg) ctx.waitUntil(cache.put(ck, new Response(corpo, { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=2' } })));
      return new Response(corpo, { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
    }
    const me = await usuarioAtual(req, env);
    if (url.pathname.startsWith('/api/')) {
      if (!me) return json({ erro: 'login' }, 401);
      return api(req, env, url.pathname.slice(5), me);
    }
    return me ? pagina(req, APP) : html(LOGIN(false));
  },
};
