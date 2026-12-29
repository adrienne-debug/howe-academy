// us_runtime.js — the runtime half of us.js (tools/build_us_js.py pastes it after US_DATA). Hands back one card's picture as
// a data URI the app's <img src> can show: a photo from us_pics_1.js / us_pics_2.js (window.HoweUSPics), or a drawing made
// here — the flag (4 U.S.C. §1–2 proportions), the holidays, the civics diagrams, the amendment icons, a badge for a person
// with no true likeness, and, with geo.js loaded (window.HoweGeo), the 13-colony maps and the battle/war pins. Pure: no DOM,
// no network, no app globals; loads in Node for test_us_data.js (module.exports) and in the browser (window.HoweUS).
const D = US_DATA;
const COL = { red: "#B22234", blue: "#3C3B6E", white: "#ffffff", ink: "#1f2937", mute: "#6b7280", line: "#9ca3af", pale: "#f3f4f6",
  gold: "#d97706", gold2: "#fbbf24", green: "#15803d", sky: "#e0f2fe", navy: "#1e3a8a", lit: "#f97316", brown: "#92400e", skin: "#e7b98f",
  region: { "New England": "#0072B2", "Middle": "#009E73", "Southern": "#E69F00" } };
const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const num = v => (Math.round(v * 10) / 10).toString();
const S = 300;
function svg(body, vb, w, h) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (vb || ("0 0 " + S + " " + S)) + '" width="' + (w || S) + '" height="' + (h || S) + '">' + body + '</svg>'; }
function uri(t) { return t ? "data:image/svg+xml;utf8," + encodeURIComponent(t) : null; }
function bg(fill) { return '<rect x="0" y="0" width="300" height="300" rx="28" fill="' + (fill || "#f8fafc") + '"/>'; }
function R(x, y, w, h, f, o) { o = o || {}; return '<rect x="' + num(x) + '" y="' + num(y) + '" width="' + num(w) + '" height="' + num(h) + '"' + (o.rx ? ' rx="' + num(o.rx) + '"' : "") + ' fill="' + (f || "none") + '"' + (o.s ? ' stroke="' + o.s + '" stroke-width="' + (o.sw || 4) + '"' : "") + (o.t ? ' transform="' + o.t + '"' : "") + '/>'; }
function Cc(x, y, r, f, o) { o = o || {}; return '<circle cx="' + num(x) + '" cy="' + num(y) + '" r="' + num(r) + '" fill="' + (f || "none") + '"' + (o.s ? ' stroke="' + o.s + '" stroke-width="' + (o.sw || 4) + '"' : "") + '/>'; }
function P(d, f, o) { o = o || {}; return '<path d="' + d + '" fill="' + (f || "none") + '"' + (o.s ? ' stroke="' + o.s + '" stroke-width="' + (o.sw || 4) + '" stroke-linejoin="round" stroke-linecap="round"' : "") + (o.t ? ' transform="' + o.t + '"' : "") + '/>'; }
function T(x, y, t, size, fill, o) { o = o || {}; return '<text x="' + num(x) + '" y="' + num(y) + '" font-family="DM Sans, Nunito, Arial, sans-serif" font-size="' + size + '" font-weight="' + (o.w || 800) + '" fill="' + (fill || COL.ink) + '" text-anchor="' + (o.a || "middle") + '">' + esc(t) + '</text>'; }
function G(t, body) { return '<g transform="' + t + '">' + body + '</g>'; }
function starPts(cx, cy, r) { let p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.382 : r; p.push(num(cx + rr * Math.cos(a)) + "," + num(cy + rr * Math.sin(a))); } return p.join(" "); }
function star(cx, cy, r, f, o) { o = o || {}; return '<polygon points="' + starPts(cx, cy, r) + '" fill="' + (f || COL.white) + '"' + (o.s ? ' stroke="' + o.s + '" stroke-width="' + (o.sw || 3) + '" stroke-linejoin="round"' : "") + '/>'; }

// ── the flag: hoist 1.0, fly 1.9; 13 stripes; canton 7/13 × 0.76; 50 stars in 9 rows of 6 and 5 (4 U.S.C. §1–2; EO 10834) ──
function flagBody(x, y, w) {
  const h = w / 1.9, sh = h / 13; let b = R(x, y, w, h, COL.white);
  for (let i = 0; i < 13; i += 2) b += R(x, y + i * sh, w, sh, COL.red);
  const cw = 0.76 * h, ch = 7 * sh; b += R(x, y, cw, ch, COL.blue);
  const E = 0.054 * h, H = 0.063 * h, K = 0.0616 * h;
  for (let r = 1; r <= 9; r++) for (let c = 1; c <= 11; c++) if ((r + c) % 2 === 0) b += star(x + c * H, y + r * E, K / 2);
  return b + R(x, y, w, h, "none", { s: "#d1d5db", sw: 1.5 });
}
const flag = () => svg(bg("#eef2ff") + flagBody(15, 79, 270));
// ── people and things (each draws inside a 300 box) ──
function person(x, y, s, f, o) { o = o || {}; s = s || 1; return G("translate(" + num(x) + " " + num(y) + ") scale(" + num(s) + ")", Cc(0, -38, 16, o.skin || COL.skin) + P("M-28 20 Q-28 -16 0 -18 Q28 -16 28 20 Z", f || COL.navy) + (o.hair ? P("M-17 -42 Q0 -66 17 -42 Q12 -52 0 -54 Q-12 -52 -17 -42Z", o.hair) : "")); }
function dome(x, y, s, f) { s = s || 1; f = f || "#e5e7eb"; let b = R(-60, 20, 120, 10, f, { s: COL.ink, sw: 3 }) + R(-50, -10, 100, 30, f, { s: COL.ink, sw: 3 });
  for (let i = -40; i <= 40; i += 16) b += R(i - 3, -8, 6, 26, COL.ink);
  b += P("M-34 -10 Q-34 -52 0 -54 Q34 -52 34 -10 Z", f, { s: COL.ink, sw: 3 }) + R(-4, -66, 8, 12, COL.ink) + Cc(0, -68, 4, COL.ink);
  return G("translate(" + num(x) + " " + num(y) + ") scale(" + num(s) + ")", b); }
function ballotBox(x, y, s) { return G("translate(" + num(x) + " " + num(y) + ") scale(" + num(s || 1) + ")", R(-30, -78, 46, 56, COL.white, { s: COL.ink, sw: 3, t: "rotate(-8)" }) + P("M-18 -52 l8 9 l16 -20", "none", { s: COL.green, sw: 6 }) + R(-60, -30, 120, 90, COL.navy, { rx: 6 }) + R(-34, -34, 68, 8, COL.ink, { rx: 4 }) + star(0, 18, 18, COL.white)); }
function paper(x, y, s, inner) { return G("translate(" + num(x) + " " + num(y) + ") scale(" + num(s || 1) + ")", P("M-45 -60 h70 l20 20 v100 h-90 Z", COL.white, { s: COL.ink, sw: 3 }) + P("M25 -60 v20 h20", "none", { s: COL.ink, sw: 3 }) + (inner || "")); }
function lines(x, y, n, w, gap) { let b = ""; for (let i = 0; i < n; i++) b += R(x, y + i * gap, w - (i === n - 1 ? w * 0.35 : 0), 5, COL.line, { rx: 2.5 }); return b; }
function checkboxes() { let b = ""; for (let i = 0; i < 3; i++) { b += R(-30, -30 + i * 28, 16, 16, COL.white, { s: COL.ink, sw: 2.5 }) + R(-6, -24 + i * 28, 40, 5, COL.line, { rx: 2.5 }); } return b + P("M-28 -22 l5 6 l10 -12", "none", { s: COL.green, sw: 4 }); }
function scales(x, y, s, f) { f = f || COL.gold; return G("translate(" + num(x) + " " + num(y) + ") scale(" + num(s || 1) + ")", R(-4, -60, 8, 110, f) + R(-36, 46, 72, 10, f, { rx: 4 }) + R(-70, -54, 140, 7, f, { rx: 3 }) + Cc(0, -62, 8, f) +
  P("M-62 -50 L-82 0 M-62 -50 L-42 0 M62 -50 L42 0 M62 -50 L82 0", "none", { s: f, sw: 3 }) + P("M-88 0 Q-62 26 -36 0 Z", f) + P("M36 0 Q62 26 88 0 Z", f)); }
function gavel(x, y, s) { return G("translate(" + num(x) + " " + num(y) + ") scale(" + num(s || 1) + ") rotate(-35)", R(-50, -16, 70, 32, COL.brown, { rx: 6 }) + R(-6, 14, 12, 80, COL.brown, { rx: 4 }) + R(-56, -12, 8, 24, "#78350f", { rx: 2 }) + R(18, -12, 8, 24, "#78350f", { rx: 2 })); }
function scroll(x, y, s, inner) { return G("translate(" + num(x) + " " + num(y) + ") scale(" + num(s || 1) + ")", R(-60, -70, 120, 140, "#fef3c7", { s: "#b45309", sw: 3 }) + Cc(-60, -70, 10, "#fde68a", { s: "#b45309", sw: 3 }) + Cc(60, 70, 10, "#fde68a", { s: "#b45309", sw: 3 }) + (inner || lines(-42, -45, 6, 84, 17))); }
function house(x, y, s, f) { return G("translate(" + num(x) + " " + num(y) + ") scale(" + num(s || 1) + ")", P("M-60 -5 L0 -60 L60 -5 Z", f || "#b91c1c") + R(-46, -5, 92, 65, "#fde68a", { s: COL.ink, sw: 3 }) + R(-12, 22, 24, 38, COL.brown)); }
function coin(x, y, r, t) { return Cc(x, y, r, "#fcd34d", { s: COL.gold, sw: 4 }) + T(x, y + r * 0.36, t || "$", r * 1.0, "#92400e"); }
function calendar(x, y, s, big, f) { return G("translate(" + num(x) + " " + num(y) + ") scale(" + num(s || 1) + ")", R(-60, -55, 120, 115, COL.white, { s: COL.ink, sw: 3, rx: 10 }) + R(-60, -55, 120, 30, f || COL.red, { rx: 10 }) + R(-60, -35, 120, 10, f || COL.red) + R(-35, -66, 8, 22, COL.ink, { rx: 3 }) + R(27, -66, 8, 22, COL.ink, { rx: 3 }) + (big ? T(0, 40, big, 56, COL.ink) : "")); }
function check(x, y, s, f) { return P("M" + num(x - 30 * s) + " " + num(y) + " l" + num(22 * s) + " " + num(24 * s) + " l" + num(42 * s) + " " + num(-50 * s), "none", { s: f || COL.green, sw: 12 * s }); }
function cross(x, y, r, f) { return P("M" + num(x - r) + " " + num(y - r) + " L" + num(x + r) + " " + num(y + r) + " M" + num(x + r) + " " + num(y - r) + " L" + num(x - r) + " " + num(y + r), "none", { s: f || "#dc2626", sw: 14 }); }
function bottle(x, y, s) { return G("translate(" + num(x) + " " + num(y) + ") scale(" + num(s || 1) + ")", P("M-10 -70 h20 v30 q24 12 24 40 v70 h-68 v-70 q0 -28 24 -40 Z", "#86efac", { s: COL.green, sw: 3 }) + R(-12, -78, 24, 10, COL.brown)); }
function chain(x, y, broken) { let b = ""; const link = (cx, cy, rot) => '<ellipse cx="' + num(cx) + '" cy="' + num(cy) + '" rx="26" ry="15" fill="none" stroke="#6b7280" stroke-width="9" transform="rotate(' + rot + ' ' + num(cx) + ' ' + num(cy) + ')"/>';
  b += link(x - 80, y, -20) + link(x - 42, y - 6, 20); if (broken) b += P("M" + num(x - 12) + " " + num(y - 20) + " q 10 10 0 26", "none", { s: "#6b7280", sw: 9 }) + P("M" + num(x + 14) + " " + num(y - 18) + " q -10 10 0 26", "none", { s: "#6b7280", sw: 9 }) + P("M" + num(x - 6) + " " + num(y - 40) + " l 8 -14 M" + num(x + 4) + " " + num(y + 28) + " l 8 14", "none", { s: COL.gold, sw: 5 });
  return b + link(x + 42, y + 6, 20) + link(x + 80, y, -20); }
function speech(x, y, s) { return G("translate(" + num(x) + " " + num(y) + ") scale(" + num(s || 1) + ")", P("M-70 -50 h140 q14 0 14 14 v60 q0 14 -14 14 h-90 l-30 26 v-26 h-20 q-14 0 -14 -14 v-60 q0 -14 14 -14 Z", COL.white, { s: COL.navy, sw: 5 }) + lines(-50, -28, 3, 100, 18)); }
function shield(x, y, s, inner) { return G("translate(" + num(x) + " " + num(y) + ") scale(" + num(s || 1) + ")", P("M0 -70 L60 -50 Q60 30 0 70 Q-60 30 -60 -50 Z", COL.navy, { s: COL.gold, sw: 5 }) + (inner || star(0, -5, 30, COL.white))); }
function people3(x, y, s, fills) { fills = fills || [COL.navy, COL.red, COL.green]; return person(x - 55 * (s || 1), y + 6, (s || 1) * 0.85, fills[0]) + person(x + 55 * (s || 1), y + 6, (s || 1) * 0.85, fills[2]) + person(x, y, s || 1, fills[1]); }
function clockFace(x, y, r) { return Cc(x, y, r, COL.white, { s: COL.ink, sw: 5 }) + P("M" + num(x) + " " + num(y) + " V" + num(y - r * 0.7) + " M" + num(x) + " " + num(y) + " L" + num(x + r * 0.45) + " " + num(y + r * 0.2), "none", { s: COL.ink, sw: 6 }); }
function chairs(x, y, n, f) { let b = ""; for (let i = 0; i < n; i++) { const r = Math.floor(i / 6), c = i % 6; b += R(x - 105 + c * 36, y - 30 + r * 46, 26, 30, f || COL.brown, { rx: 5 }); } return b; }
function arrow(x1, y1, x2, y2, f) { const a = Math.atan2(y2 - y1, x2 - x1), h = 16; return P("M" + num(x1) + " " + num(y1) + " L" + num(x2) + " " + num(y2), "none", { s: f || COL.ink, sw: 7 }) + P("M" + num(x2) + " " + num(y2) + " L" + num(x2 - h * Math.cos(a - 0.5)) + " " + num(y2 - h * Math.sin(a - 0.5)) + " L" + num(x2 - h * Math.cos(a + 0.5)) + " " + num(y2 - h * Math.sin(a + 0.5)) + " Z", f || COL.ink); }
function skyline(x, y) { return R(x - 100, y - 40, 40, 80, "#94a3b8") + R(x - 56, y - 80, 44, 120, "#64748b") + R(x - 8, y - 55, 36, 95, "#94a3b8") + R(x + 32, y - 100, 40, 140, "#475569") + R(x + 76, y - 30, 30, 70, "#94a3b8"); }
function ship(x, y, s) { return G("translate(" + num(x) + " " + num(y) + ") scale(" + num(s || 1) + ")", P("M-90 20 L90 20 L66 52 L-70 52 Z", COL.brown) + R(-4, -80, 6, 100, "#78350f") + P("M6 -76 L6 10 L70 10 Z", COL.white, { s: COL.mute, sw: 2 }) + P("M-6 -60 L-6 10 L-66 10 Z", COL.white, { s: COL.mute, sw: 2 }) + P("M2 -82 l24 6 l-24 6 Z", COL.red)); }
function globe(x, y, r) { return Cc(x, y, r, "#bfdbfe", { s: COL.navy, sw: 4 }) + P("M" + num(x - r * 0.55) + " " + num(y - r * 0.55) + " q" + num(r * 0.3) + " " + num(-r * 0.2) + " " + num(r * 0.5) + " " + num(r * 0.15) + " q" + num(r * 0.1) + " " + num(r * 0.5) + " " + num(r * 0.25) + " " + num(r * 0.9) + " q" + num(-r * 0.35) + " 0 " + num(-r * 0.45) + " " + num(-r * 0.55) + " Z", "#4ade80", { s: COL.green, sw: 2 }) + '<ellipse cx="' + num(x) + '" cy="' + num(y) + '" rx="' + num(r * 0.45) + '" ry="' + num(r) + '" fill="none" stroke="' + COL.navy + '" stroke-width="2" opacity="0.5"/>' + P("M" + num(x - r) + " " + num(y) + " H" + num(x + r), "none", { s: COL.navy, sw: 2 }); }
function hand(x, y, s, f) { return G("translate(" + num(x) + " " + num(y) + ") scale(" + num(s || 1) + ")", R(-26, -10, 52, 56, f || COL.skin, { rx: 14 }) + R(-26, -52, 11, 50, f || COL.skin, { rx: 5.5 }) + R(-12, -60, 11, 56, f || COL.skin, { rx: 5.5 }) + R(2, -58, 11, 54, f || COL.skin, { rx: 5.5 }) + R(16, -48, 10, 44, f || COL.skin, { rx: 5 }) + R(-46, 0, 26, 11, f || COL.skin, { rx: 5.5, t: "rotate(-35 -33 5)" })); }

// ── holidays (Stage 2) ──
const HOLIDAY = {
  "New Year's Day": () => bg("#eef2ff") + clockFace(150, 160, 78) + Cc(60, 60, 8, COL.red) + Cc(240, 70, 7, COL.gold) + Cc(250, 240, 8, COL.green) + Cc(50, 240, 7, COL.navy) + R(90, 40, 10, 10, COL.gold, { t: "rotate(30 95 45)" }) + R(215, 120, 10, 10, COL.red, { t: "rotate(20 220 125)" }),
  "Martin Luther King Jr Day": () => bg("#ecfeff") + P("M70 170 Q120 110 190 130 Q215 90 255 92 Q230 108 232 128 Q262 150 230 182 Q180 214 110 196 Q80 190 70 170 Z", COL.white, { s: "#0e7490", sw: 4 }) + P("M120 160 Q160 70 210 60 Q190 110 190 140", "#f0f9ff", { s: "#0e7490", sw: 4 }) + Cc(238, 108, 4, COL.ink) + P("M256 100 l18 6 l-18 6 Z", COL.gold) + P("M60 230 q30 -20 60 0 t60 0", "none", { s: COL.green, sw: 6 }),
  "Presidents' Day": () => bg("#f5f3ff") + '<ellipse cx="105" cy="150" rx="62" ry="78" fill="#fde68a" stroke="' + COL.gold + '" stroke-width="7"/>' + '<ellipse cx="200" cy="150" rx="62" ry="78" fill="#fde68a" stroke="' + COL.gold + '" stroke-width="7"/>' + person(105, 182, 1.1, COL.ink) + person(200, 182, 1.1, COL.ink) + star(150, 50, 18, COL.red),
  "Memorial Day": () => bg("#f0fdf4") + R(70, 40, 8, 220, "#78716c") + G("translate(78 115)", flagBody(0, 0, 120)) + Cc(210, 225, 22, "#dc2626") + Cc(210, 225, 8, COL.ink) + P("M210 247 v30", "none", { s: COL.green, sw: 5 }),
  "Juneteenth": () => bg("#fff7ed") + Cc(150, 200, 70, "#f59e0b") + R(0, 200, 300, 100, "#16a34a", { rx: 0 }) + P("M0 200 H300", "none", { s: "#15803d", sw: 4 }) + [-60, -30, 0, 30, 60].map(a => P("M" + num(150 + 90 * Math.sin(a * Math.PI / 180)) + " " + num(200 - 90 * Math.cos(a * Math.PI / 180)) + " L" + num(150 + 120 * Math.sin(a * Math.PI / 180)) + " " + num(200 - 120 * Math.cos(a * Math.PI / 180)), "none", { s: "#f59e0b", sw: 8 })).join("") + star(150, 50, 18, COL.red),
  "Independence Day": () => bg("#0f172a") + [[90, 100, COL.red], [210, 90, "#60a5fa"], [150, 190, COL.gold2]].map(f => { let b = ""; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; b += P("M" + num(f[0] + 14 * Math.cos(a)) + " " + num(f[1] + 14 * Math.sin(a)) + " L" + num(f[0] + 55 * Math.cos(a)) + " " + num(f[1] + 55 * Math.sin(a)), "none", { s: f[2], sw: 6 }); } return b + Cc(f[0], f[1], 7, COL.white); }).join(""),
  "Labor Day": () => bg("#fefce8") + P("M60 190 Q60 90 150 86 Q240 90 240 190 Z", "#facc15", { s: "#a16207", sw: 6 }) + R(40, 186, 220, 22, "#facc15", { s: "#a16207", sw: 6, rx: 10 }) + R(138, 80, 24, 106, "#eab308"),
  "Columbus Day": () => bg("#e0f2fe") + ship(150, 165, 1.3) + P("M20 250 q30 -14 60 0 t60 0 t60 0 t60 0 t60 0", "none", { s: "#0284c7", sw: 6 }),
  "Veterans Day": () => bg("#eff6ff") + P("M110 40 L150 140 L190 40 Z", COL.red) + P("M126 40 L150 100 L174 40 Z", COL.blue) + Cc(150, 180, 62, COL.gold2, { s: COL.gold, sw: 7 }) + star(150, 180, 40, COL.white, { s: COL.gold, sw: 3 }),
  "Thanksgiving": () => bg("#fff7ed") + [-70, -42, -14, 14, 42, 70].map((a, i) => '<ellipse cx="' + num(150 + 75 * Math.sin(a * Math.PI / 180)) + '" cy="' + num(165 - 75 * Math.cos(a * Math.PI / 180)) + '" rx="22" ry="48" fill="' + ["#b45309", "#ea580c", "#facc15", "#ea580c", "#b45309", "#facc15"][i] + '" transform="rotate(' + a + ' ' + num(150 + 75 * Math.sin(a * Math.PI / 180)) + ' ' + num(165 - 75 * Math.cos(a * Math.PI / 180)) + ')"/>').join("") + Cc(150, 180, 55, "#92400e") + Cc(150, 125, 26, "#a16207") + Cc(142, 120, 4, COL.ink) + P("M150 128 l14 6 l-14 6 Z", COL.gold) + P("M146 140 q6 16 -2 22", "#dc2626", { s: "#dc2626", sw: 5 }) + P("M130 232 v28 M170 232 v28", "none", { s: COL.gold, sw: 6 }),
  "Christmas Day": () => bg("#f0fdf4") + P("M150 50 L235 230 H65 Z", "#16a34a") + P("M150 50 L210 170 H90 Z", "#15803d") + R(135, 230, 30, 40, COL.brown) + star(150, 52, 24, COL.gold2, { s: COL.gold, sw: 3 }) + Cc(120, 190, 8, COL.red) + Cc(180, 200, 8, COL.red) + Cc(150, 150, 8, COL.gold2),
};
// ── civics, amendments, history fallbacks ──
const ICON = {
  law: () => bg("#fef3c7") + R(40, 150, 140, 100, "#1e3a8a", { rx: 8 }) + R(52, 160, 116, 80, "#dbeafe") + P("M110 160 V240", "none", { s: "#1e3a8a", sw: 5 }) + gavel(205, 110, 1.1),
  citizen: () => bg("#eef2ff") + person(130, 210, 2.0, COL.navy) + R(205, 60, 5, 150, "#78716c") + G("translate(210 60)", flagBody(0, 0, 70)),
  rights: () => bg("#eef2ff") + shield(150, 150, 1.6, check(150 - 150 + 0, 0, 1.3, COL.white)),
  responsibilities: () => bg("#f0fdf4") + paper(150, 155, 1.5, checkboxes()),
  democracy: () => bg("#eef2ff") + people3(110, 195, 1.15) + ballotBox(230, 200, 0.75),
  republic: () => bg("#eef2ff") + people3(80, 220, 0.75) + arrow(140, 180, 175, 180) + dome(235, 175, 0.9),
  veto: () => bg("#fef2f2") + paper(150, 150, 1.6, lines(-30, -30, 5, 66, 18)) + cross(150, 150, 60),
  senator: () => bg("#eef2ff") + person(105, 230, 1.6, COL.navy) + person(195, 230, 1.6, COL.red) + dome(150, 95, 0.8),
  representative: () => bg("#eef2ff") + person(110, 230, 2.0, COL.navy) + Cc(215, 100, 34, "#dc2626") + P("M187 118 L215 175 L243 118 Z", "#dc2626") + Cc(215, 100, 13, COL.white),
  bill: () => bg("#f8fafc") + paper(70, 150, 0.9, lines(-30, -30, 5, 60, 18)) + arrow(115, 150, 150, 150) + dome(205, 165, 0.75) + check(225, 75, 0.8),
  governor: () => bg("#fff7ed") + person(110, 235, 1.8, COL.green) + dome(215, 140, 0.75) + star(215, 50, 20, COL.gold2, { s: COL.gold, sw: 3 }),
  mayor: () => bg("#f8fafc") + skyline(150, 190) + person(150, 270, 1.4, COL.red),
  capitol: () => bg("#eef2ff") + dome(150, 175, 1.8),
  vote: () => bg("#eef2ff") + ballotBox(150, 175, 1.5),
  election: () => bg("#eef2ff") + calendar(150, 160, 1.5, "", COL.blue) + check(150, 175, 1.2),
  ballot: () => bg("#f8fafc") + paper(150, 155, 1.6, checkboxes()),
  jury: () => bg("#fef3c7") + chairs(150, 150, 12) + scales(150, 85, 0.45),
  amendment: () => bg("#fef3c7") + scroll(130, 150, 1.2) + Cc(225, 90, 34, COL.green) + P("M225 70 V110 M205 90 H245", "none", { s: COL.white, sw: 9 }),
  ratify: () => bg("#fef3c7") + scroll(130, 150, 1.2) + P("M210 180 l-14 60 l24 -16 l24 16 l-14 -60", COL.red) + Cc(220, 165, 38, "#dc2626", { s: "#991b1b", sw: 5 }) + check(220, 165, 0.6, COL.white),
  preamble: () => bg("#fef3c7") + scroll(150, 150, 1.5, R(-42, -48, 84, 14, "#92400e", { rx: 4 }) + lines(-42, -18, 5, 84, 16)),
  monroe: () => bg("#eff6ff") + globe(130, 160, 85) + hand(235, 170, 1.0),
  seneca: () => bg("#fdf4ff") + people3(140, 210, 1.3, ["#7c3aed", "#db2777", "#7c3aed"]) + scroll(240, 95, 0.5),
  reconstruction: () => bg("#f8fafc") + house(130, 180, 1.5, "#64748b") + R(195, 90, 12, 110, COL.brown, { rx: 4, t: "rotate(30 200 145)" }) + R(215, 70, 40, 26, "#6b7280", { rx: 4, t: "rotate(30 235 83)" }),
  factory: () => bg("#f1f5f9") + P("M30 250 V150 L80 120 V150 L130 120 V150 L180 120 V150 L230 120 V250 Z", "#94a3b8", { s: "#475569", sw: 4 }) + R(240, 70, 26, 180, "#64748b") + Cc(253, 50, 14, "#cbd5e1") + Cc(268, 30, 18, "#e2e8f0") + R(60, 190, 30, 30, "#fde68a") + R(130, 190, 30, 30, "#fde68a"),
  newdeal: () => bg("#fefce8") + P("M60 170 Q60 80 150 76 Q240 80 240 170 Z", "#facc15", { s: "#a16207", sw: 6 }) + R(40, 166, 220, 22, "#facc15", { s: "#a16207", sw: 6, rx: 10 }) + T(150, 245, "", 10),
  school: () => bg("#fef2f2") + house(150, 190, 1.7, "#b91c1c") + R(138, 40, 24, 40, "#b91c1c") + P("M130 40 L150 22 L170 40 Z", "#7f1d1d") + Cc(150, 58, 7, COL.gold2),
  tribute: () => bg("#0f172a") + P("M118 270 L128 20 L142 20 L132 270 Z", "#bfdbfe") + P("M168 270 L158 20 L172 20 L182 270 Z", "#bfdbfe") + R(40, 262, 220, 14, "#334155", { rx: 4 }) + star(60, 50, 4, COL.white) + star(240, 80, 4, COL.white) + star(220, 40, 3, COL.white),
  // 2026-12-25: westward and immigration cards (drawings only)
  manifest: () => bg("#fff7ed") + Cc(60, 110, 38, "#fbbf24") + P("M0 215 Q75 180 150 205 T300 195 V300 H0 Z", "#86efac") + arrow(250, 150, 110, 150, COL.navy) + R(238, 150, 5, 80, "#78716c") + G("translate(243 150)", flagBody(0, 0, 50)),
  homestead: () => bg("#f0fdf4") + R(0, 190, 300, 110, "#bbf7d0", { rx: 0 }) + [205, 228, 251, 274].map(y => P("M150 " + y + " H290", "none", { s: "#15803d", sw: 4 })).join("") + house(90, 170, 1.1, "#92400e") + Cc(240, 70, 30, "#fbbf24"),
  newcomers: () => bg("#e0f2fe") + ship(105, 150, 0.95) + P("M10 215 q24 -12 48 0 t48 0 t48 0 t48 0", "none", { s: "#0284c7", sw: 6 }) + people3(215, 235, 0.8),
  exclusion: () => bg("#fef2f2") + ship(150, 150, 1.1) + P("M40 235 q28 -12 56 0 t56 0 t56 0 t56 0", "none", { s: "#0284c7", sw: 6 }) + cross(150, 150, 70),
  quota: () => bg("#f8fafc") + paper(105, 150, 1.3, lines(-30, -34, 5, 62, 18)) + hand(225, 170, 1.1),
  opendoor: () => bg("#eff6ff") + globe(115, 155, 75) + arrow(185, 155, 230, 155, COL.green) + R(238, 95, 46, 120, COL.brown, { rx: 4 }) + Cc(274, 158, 5, COL.gold2),
  // 2026-12-28 🔎 USDEEP: Stages 11–15 (Reconstruction to civil rights), drawings only. A person's card shows what they did, never an invented face.
  mourning: () => bg("#f1f5f9") + R(146, 40, 8, 230, "#78716c") + G("translate(154 120)", flagBody(0, 0, 110)) + R(60, 262, 180, 12, "#475569", { rx: 4 }),
  codes: () => bg("#fef2f2") + paper(120, 150, 1.5, lines(-30, -34, 5, 62, 18)) + chain(215, 235, false),
  gavel: () => bg("#fef3c7") + gavel(150, 130, 1.5) + R(70, 232, 160, 20, COL.brown, { rx: 6 }),
  bag: () => bg("#fff7ed") + P("M70 120 Q150 90 230 120 L240 240 H60 Z", "#b45309", { s: "#78350f", sw: 5 }) + P("M110 112 Q150 40 190 112", "none", { s: "#78350f", sw: 9 }) + P("M95 150 H205 M95 185 H205 M95 220 H205", "none", { s: "#fbbf24", sw: 5 }),
  novote: () => bg("#fef2f2") + ballotBox(150, 175, 1.4) + cross(150, 160, 78),
  deal: () => bg("#eef2ff") + person(85, 230, 1.5, COL.navy) + person(215, 230, 1.5, COL.red) + paper(150, 105, 0.7, lines(-30, -30, 4, 60, 18)),
  apart: () => bg("#f8fafc") + person(80, 225, 1.5, "#7c2d12", { skin: "#8d5524" }) + person(220, 225, 1.5, COL.navy) + R(143, 40, 14, 230, "#475569", { rx: 4 }),
  court: () => bg("#fef3c7") + P("M40 110 L150 45 L260 110 Z", "#e5e7eb", { s: COL.ink, sw: 4 }) + [70, 115, 160, 205].map(x => R(x, 118, 22, 110, "#e5e7eb", { s: COL.ink, sw: 3 })).join("") + R(40, 232, 220, 20, "#e5e7eb", { s: COL.ink, sw: 4 }) + scales(150, 86, 0.26, COL.gold),
  money: () => bg("#fefce8") + coin(95, 200, 46) + coin(150, 150, 46) + coin(205, 200, 46) + star(150, 62, 22, COL.gold2, { s: COL.gold, sw: 3 }),
  steel: () => bg("#f1f5f9") + R(40, 80, 220, 26, "#64748b", { rx: 4 }) + R(136, 106, 28, 100, "#64748b") + R(40, 206, 220, 26, "#64748b", { rx: 4 }) + Cc(70, 93, 5, "#cbd5e1") + Cc(230, 93, 5, "#cbd5e1") + Cc(70, 219, 5, "#cbd5e1") + Cc(230, 219, 5, "#cbd5e1"),
  oil: () => bg("#fff7ed") + P("M150 40 L95 250 M150 40 L205 250 M108 200 H192 M120 150 H180 M132 100 H168 M108 200 L180 150 M192 200 L120 150", "none", { s: COL.ink, sw: 6 }) + P("M240 150 q22 34 0 52 q-22 -18 0 -52 Z", COL.ink) + R(70, 250, 160, 12, "#78716c", { rx: 4 }),
  monopoly: () => bg("#f8fafc") + R(95, 70, 110, 170, "#475569", { rx: 6 }) + [0, 1, 2].map(r => [0, 1].map(c => R(113 + c * 44, 90 + r * 46, 28, 28, "#fde68a")).join("")).join("") + house(48, 235, 0.42, "#9ca3af") + house(252, 235, 0.42, "#9ca3af"),
  rail: () => bg("#e0f2fe") + R(60, 120, 130, 80, COL.ink, { rx: 10 }) + R(190, 90, 60, 110, "#b91c1c", { rx: 6 }) + R(204, 104, 32, 30, "#fde68a") + R(80, 86, 22, 36, COL.ink) + Cc(91, 66, 14, "#cbd5e1") + Cc(112, 44, 18, "#e2e8f0") + Cc(95, 210, 22, "#475569", { s: COL.ink, sw: 4 }) + Cc(150, 210, 22, "#475569", { s: COL.ink, sw: 4 }) + Cc(222, 210, 22, "#475569", { s: COL.ink, sw: 4 }) + R(20, 236, 260, 10, "#78716c", { rx: 4 }),
  phone: () => bg("#eef2ff") + P("M75 105 Q150 40 225 105", "none", { s: COL.ink, sw: 26 }) + R(55, 95, 46, 40, COL.ink, { rx: 12 }) + R(199, 95, 46, 40, COL.ink, { rx: 12 }) + P("M85 250 L105 150 H195 L215 250 Z", COL.ink) + Cc(150, 200, 30, "#e5e7eb") + Cc(150, 200, 9, COL.ink),
  bulb: () => bg("#fefce8") + Cc(150, 125, 72, "#fde047", { s: COL.gold, sw: 6 }) + R(122, 190, 56, 46, "#9ca3af", { rx: 8 }) + P("M124 205 H176 M124 220 H176", "none", { s: "#4b5563", sw: 4 }) + P("M130 140 l14 -26 l12 26 l14 -26", "none", { s: COL.gold, sw: 5 }),
  bridge: () => bg("#e0f2fe") + R(0, 225, 300, 75, "#7dd3fc", { rx: 0 }) + R(78, 70, 24, 170, COL.brown) + R(198, 70, 24, 170, COL.brown) + P("M0 110 Q45 190 90 78 Q150 215 210 78 Q255 190 300 110", "none", { s: COL.ink, sw: 5 }) + R(0, 188, 300, 12, COL.ink) + [30, 55, 120, 150, 180, 245, 270].map(x => P("M" + x + " 190 V" + (x === 150 ? 148 : 140), "none", { s: COL.ink, sw: 2 })).join(""),
  tower: () => bg("#e0f2fe") + R(105, 40, 90, 225, "#64748b", { s: COL.ink, sw: 4 }) + [0, 1, 2, 3, 4, 5, 6].map(r => [0, 1, 2].map(c => R(117 + c * 24, 54 + r * 29, 16, 18, "#fde68a")).join("")).join("") + R(40, 265, 220, 12, "#78716c", { rx: 4 }),
  tenement: () => bg("#f1f5f9") + R(60, 60, 180, 200, "#b45309", { s: "#78350f", sw: 4 }) + [0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => R(76 + c * 40, 76 + r * 44, 26, 30, (r + c) % 3 ? "#fde68a" : "#475569")).join("")).join("") + P("M60 122 H240 M60 166 H240 M60 210 H240", "none", { s: "#78350f", sw: 3 }),
  machine: () => bg("#eef2ff") + ballotBox(95, 185, 0.8) + arrow(150, 150, 185, 150, COL.gold) + coin(235, 150, 40),
  union: () => bg("#eff6ff") + people3(150, 225, 1.2) + R(146, 30, 8, 120, "#78716c") + R(90, 30, 120, 62, COL.white, { s: COL.ink, sw: 4, rx: 6 }) + P("M108 50 H192 M108 70 H170", "none", { s: COL.navy, sw: 7 }),
  childwork: () => bg("#f1f5f9") + P("M20 250 V140 L70 110 V140 L120 110 V140 L170 110 V250 Z", "#94a3b8", { s: "#475569", sw: 4 }) + R(180, 80, 22, 170, "#64748b") + Cc(191, 60, 12, "#cbd5e1") + person(245, 250, 0.9, COL.brown),
  plots: () => bg("#f0fdf4") + R(40, 60, 220, 180, "#bbf7d0", { s: "#15803d", sw: 5 }) + P("M113 60 V240 M187 60 V240 M40 120 H260 M40 180 H260", "none", { s: "#15803d", sw: 4 }) + cross(224, 90, 16) + cross(150, 150, 16) + cross(76, 210, 16) + cross(224, 210, 16) + cross(150, 90, 16) + cross(76, 150, 16),
  farmvote: () => bg("#f0fdf4") + house(95, 190, 1.1, "#b91c1c") + ballotBox(225, 195, 0.8) + Cc(240, 60, 26, "#fbbf24"),
  fix: () => bg("#eef2ff") + dome(150, 185, 1.4) + P("M215 55 a24 24 0 1 0 28 28 l-16 4 l-14 -14 Z", "#64748b") + R(170, 86, 58, 14, "#64748b", { rx: 6, t: "rotate(-45 200 93)" }),
  news: () => bg("#f8fafc") + R(50, 50, 200, 200, COL.white, { s: COL.ink, sw: 4, rx: 6 }) + R(66, 66, 168, 30, COL.ink, { rx: 3 }) + R(66, 110, 76, 60, "#cbd5e1") + lines(154, 112, 4, 80, 16) + lines(66, 186, 3, 168, 16),
  book: () => bg("#fef3c7") + P("M150 90 Q95 60 40 80 V230 Q95 210 150 240 Z", COL.white, { s: COL.brown, sw: 5 }) + P("M150 90 Q205 60 260 80 V230 Q205 210 150 240 Z", COL.white, { s: COL.brown, sw: 5 }) + lines(62, 110, 5, 66, 20) + lines(172, 110, 5, 66, 20),
  safe: () => bg("#f0fdf4") + shield(150, 150, 1.6, check(0, 0, 1.3, COL.white)),
  bust: () => bg("#fef2f2") + R(60, 70, 180, 170, "#475569", { rx: 8 }) + P("M150 60 L130 120 L165 150 L135 200 L158 250", "none", { s: "#fef2f2", sw: 14 }) + gavel(225, 75, 0.7),
  bank: () => bg("#eff6ff") + P("M40 110 L150 50 L260 110 Z", "#e5e7eb", { s: COL.ink, sw: 4 }) + [64, 110, 168, 214].map(x => R(x, 118, 22, 104, "#e5e7eb", { s: COL.ink, sw: 3 })).join("") + R(40, 226, 220, 22, "#e5e7eb", { s: COL.ink, sw: 4 }) + coin(150, 170, 24),
  tree: () => bg("#f0fdf4") + R(138, 190, 24, 70, COL.brown) + P("M150 40 L215 130 H180 L230 200 H70 L120 130 H85 Z", "#16a34a", { s: "#15803d", sw: 4 }) + R(40, 258, 220, 10, "#15803d", { rx: 4 }),
  park: () => bg("#e0f2fe") + P("M0 230 L90 80 L140 160 L190 60 L300 230 Z", "#94a3b8", { s: "#64748b", sw: 4 }) + P("M170 90 L190 60 L212 94 L196 86 L186 98 Z", COL.white) + R(0, 228, 300, 72, "#86efac", { rx: 0 }) + P("M60 270 L78 220 L96 270 Z", "#15803d") + P("M230 280 L246 236 L262 280 Z", "#15803d"),
  equal: () => bg("#eef2ff") + person(80, 220, 1.5, "#7c2d12", { skin: "#8d5524" }) + person(220, 220, 1.5, COL.navy) + R(128, 150, 44, 10, COL.green, { rx: 4 }) + R(128, 174, 44, 10, COL.green, { rx: 4 }),
  march: () => bg("#eff6ff") + people3(95, 235, 0.95, [COL.navy, "#db2777", COL.green]) + people3(205, 235, 0.95, ["#7c3aed", COL.red, COL.navy]) + R(40, 50, 220, 52, COL.white, { s: COL.ink, sw: 4, rx: 6 }) + P("M62 76 H238", "none", { s: COL.navy, sw: 9 }) + R(56, 102, 6, 60, "#78716c") + R(238, 102, 6, 60, "#78716c"),
  dry: () => bg("#fef2f2") + bottle(150, 170, 1.4) + cross(150, 150, 70),
  music: () => { const note = (x, y) => '<ellipse cx="' + x + '" cy="' + y + '" rx="20" ry="14" fill="' + COL.navy + '" transform="rotate(-20 ' + x + ' ' + y + ')"/>' + R(x + 14, y - 96, 7, 96, COL.navy); return bg("#fdf4ff") + note(95, 215) + note(190, 190) + P("M116 119 L211 94 V116 L116 141 Z", COL.navy) + star(235, 60, 16, COL.gold2, { s: COL.gold, sw: 3 }) + star(60, 80, 12, COL.gold2, { s: COL.gold, sw: 3 }); },
  car: () => bg("#f1f5f9") + R(50, 150, 200, 56, COL.ink, { rx: 10 }) + P("M95 150 V100 H190 L205 150 Z", COL.ink) + R(108, 110, 34, 34, "#bfdbfe") + R(150, 110, 34, 34, "#bfdbfe") + Cc(100, 212, 30, "#475569", { s: COL.ink, sw: 6 }) + Cc(205, 212, 30, "#475569", { s: COL.ink, sw: 6 }) + Cc(100, 212, 8, "#e5e7eb") + Cc(205, 212, 8, "#e5e7eb"),
  radio: () => bg("#fefce8") + R(55, 120, 190, 130, COL.brown, { rx: 16 }) + Cc(115, 185, 40, "#fde68a", { s: "#78350f", sw: 4 }) + Cc(200, 165, 14, "#fde68a") + Cc(200, 212, 14, "#fde68a") + P("M175 120 L225 50", "none", { s: COL.ink, sw: 5 }) + P("M95 90 q20 -30 0 -60 M70 100 q36 -40 0 -80", "none", { s: COL.gold, sw: 5 }),
  arts: () => bg("#fdf4ff") + P("M150 60 Q250 60 250 150 Q250 215 200 205 Q175 200 175 222 Q175 250 150 250 Q50 250 50 150 Q50 60 150 60 Z", "#fde68a", { s: COL.brown, sw: 5 }) + Cc(105, 120, 16, COL.red) + Cc(160, 100, 16, COL.navy) + Cc(210, 135, 16, COL.green) + Cc(95, 180, 16, "#7c3aed"),
  plane: () => bg("#e0f2fe") + P("M40 160 Q150 120 250 150 Q270 158 250 168 Q150 190 40 172 Z", "#e5e7eb", { s: COL.ink, sw: 4 }) + R(110, 100, 90, 16, "#9ca3af", { s: COL.ink, sw: 3, rx: 6 }) + P("M130 116 V150 M180 116 V150", "none", { s: COL.ink, sw: 4 }) + P("M40 160 L30 120 L60 156", "#e5e7eb", { s: COL.ink, sw: 4 }) + P("M258 120 V200", "none", { s: COL.ink, sw: 6 }) + P("M20 250 q30 -14 60 0 t60 0 t60 0 t60 0", "none", { s: "#0284c7", sw: 5 }),
  credit: () => bg("#f8fafc") + calendar(105, 150, 1.1, "", COL.blue) + coin(215, 110, 26) + coin(215, 170, 26) + coin(215, 230, 26),
  crash: () => bg("#fef2f2") + P("M40 50 V250 H270", "none", { s: COL.ink, sw: 6 }) + P("M50 150 L100 100 L140 120 L175 70 L205 150 L250 235", "none", { s: "#dc2626", sw: 9 }) + P("M250 235 L226 222 M250 235 L252 208", "none", { s: "#dc2626", sw: 9 }),
  shacks: () => bg("#f1f5f9") + house(85, 215, 0.85, "#78716c") + house(215, 215, 0.85, "#a8a29e") + house(150, 160, 0.7, "#57534e") + R(20, 262, 260, 10, "#78716c", { rx: 4 }),
  calendar100: () => bg("#eef2ff") + calendar(150, 160, 1.6, "100", COL.blue),
  social: () => bg("#eff6ff") + shield(105, 150, 1.1) + person(215, 235, 1.5, "#64748b", { hair: "#e5e7eb" }) + coin(215, 80, 28),
  camp: () => bg("#f1f5f9") + house(150, 150, 1.1, "#78716c") + P("M20 200 H280 M20 235 H280", "none", { s: COL.ink, sw: 4 }) + [50, 110, 170, 230].map(x => R(x, 180, 8, 85, COL.brown)).join("") + [80, 140, 200, 260].map(x => P("M" + (x - 6) + " 194 l12 12 M" + (x + 6) + " 194 l-12 12 M" + (x - 6) + " 229 l12 12 M" + (x + 6) + " 229 l-12 12", "none", { s: COL.ink, sw: 3 })).join(""),
  housing: () => bg("#f0fdf4") + house(150, 170, 1.7, COL.green) + P("M130 70 C110 50 150 40 150 62 C150 40 190 50 170 70 L150 90 Z", "#dc2626"),
  grapes: () => bg("#f0fdf4") + [[120, 130], [150, 130], [180, 130], [135, 158], [165, 158], [150, 186], [105, 158], [195, 158], [120, 186], [180, 186], [135, 214], [165, 214], [150, 242]].map(q => Cc(q[0], q[1], 16, "#7c3aed", { s: "#5b21b6", sw: 3 })).join("") + P("M150 115 V70 Q180 50 205 70", "none", { s: COL.brown, sw: 7 }) + P("M150 80 Q110 40 85 80 Q115 100 150 80 Z", "#16a34a"),
  voices: () => bg("#eef2ff") + people3(150, 235, 1.2, ["#b45309", COL.navy, "#15803d"]) + speech(150, 80, 0.75),
  ball: () => bg("#f0fdf4") + Cc(150, 150, 90, COL.white, { s: COL.ink, sw: 5 }) + P("M90 85 Q130 150 90 215 M210 85 Q170 150 210 215", "none", { s: "#dc2626", sw: 5 }),
  ramp: () => bg("#eff6ff") + R(190, 70, 70, 150, COL.brown, { rx: 4 }) + Cc(246, 150, 5, COL.gold2) + P("M20 250 L190 205 V250 Z", "#94a3b8", { s: COL.ink, sw: 4 }) + Cc(95, 190, 26, "none", { s: COL.navy, sw: 7 }) + P("M95 190 V140 H125", "none", { s: COL.navy, sw: 8 }) + Cc(95, 122, 13, COL.navy),
  steamship: () => bg("#e0f2fe") + P("M40 190 H260 L235 235 H65 Z", COL.brown) + R(90, 140, 120, 50, COL.white, { s: COL.ink, sw: 3 }) + R(130, 80, 22, 60, COL.ink) + R(165, 95, 22, 45, COL.ink) + Cc(141, 60, 13, "#cbd5e1") + Cc(160, 38, 17, "#e2e8f0") + P("M20 255 q30 -14 60 0 t60 0 t60 0 t60 0", "none", { s: "#0284c7", sw: 6 }),
  camera: () => bg("#f8fafc") + R(50, 100, 200, 140, COL.ink, { rx: 14 }) + R(110, 76, 60, 30, COL.ink, { rx: 6 }) + Cc(150, 170, 48, "#e5e7eb", { s: "#9ca3af", sw: 6 }) + Cc(150, 170, 24, "#1e3a8a") + R(206, 116, 26, 16, COL.gold2, { rx: 3 }),
  mountain: () => bg("#e0f2fe") + P("M0 240 L80 90 L140 180 L200 70 L300 240 Z", "#94a3b8", { s: "#64748b", sw: 4 }) + R(0, 238, 300, 62, "#d6d3d1", { rx: 0 }) + P("M30 285 Q110 235 170 265 T280 250", "none", { s: "#dc2626", sw: 6 }),
  speaker: () => bg("#eef2ff") + person(150, 175, 1.9, COL.ink, { skin: "#8d5524" }) + R(95, 190, 110, 80, COL.brown, { rx: 6 }) + R(144, 150, 8, 44, COL.ink) + Cc(148, 144, 11, "#6b7280"),
  bus: () => bg("#fefce8") + R(35, 95, 230, 115, "#facc15", { s: "#a16207", sw: 5, rx: 16 }) + [0, 1, 2, 3].map(i => R(55 + i * 50, 112, 36, 36, "#bfdbfe", { s: "#a16207", sw: 3 })).join("") + Cc(95, 215, 26, "#475569", { s: COL.ink, sw: 5 }) + Cc(210, 215, 26, "#475569", { s: COL.ink, sw: 5 }) + R(35, 168, 230, 8, "#a16207"),
  why: () => bg("#fefce8") + speech(150, 150, 1.25) + R(60, 80, 180, 100, COL.white) + T(150, 168, "Why?", 64, COL.navy),
};
// amendment icons by number (number badge drawn on top)
const AMEND = {
  1: () => speech(150, 150, 1.3), 2: () => shield(150, 155, 1.5), 3: () => house(150, 160, 1.6) + cross(205, 90, 28),
  4: () => house(150, 160, 1.6, "#475569") + R(170, 170, 38, 34, COL.gold, { rx: 6 }) + P("M178 170 v-14 a11 11 0 0 1 22 0 v14", "none", { s: COL.gold, sw: 6 }),
  5: () => person(120, 220, 1.8, COL.navy) + shield(215, 135, 0.7), 6: () => chairs(150, 185, 12) + clockFace(150, 85, 40),
  7: () => chairs(150, 185, 12) + coin(150, 85, 34), 8: () => scales(150, 160, 1.4), 9: () => paper(150, 150, 1.4, lines(-30, -36, 4, 60, 18)) + Cc(205, 210, 30, COL.green) + P("M205 192 V228 M187 210 H223", "none", { s: COL.white, sw: 8 }),
  10: () => dome(95, 170, 0.9) + arrow(150, 150, 185, 150) + house(240, 175, 0.75, COL.green), 11: () => dome(130, 170, 1.1) + hand(240, 175, 0.8),
  12: () => paper(100, 155, 1.0, T(0, 10, "P", 44, COL.navy)) + paper(205, 155, 1.0, T(0, 10, "VP", 36, COL.red)), 13: () => chain(150, 150, true),
  14: () => people3(130, 210, 1.3) + shield(240, 100, 0.55), 15: () => ballotBox(150, 165, 1.2) + person(60, 250, 0.9, "#7c2d12", { skin: "#8d5524" }) + person(240, 250, 0.9, COL.navy),
  16: () => coin(110, 160, 55) + coin(190, 140, 55), 17: () => ballotBox(110, 175, 1.0) + dome(225, 175, 0.8),
  18: () => bottle(150, 170, 1.4) + cross(150, 150, 70), 19: () => ballotBox(110, 175, 1.0) + person(225, 235, 1.6, "#db2777", { hair: COL.brown }),
  20: () => calendar(150, 160, 1.5, "20", COL.blue), 21: () => bottle(130, 170, 1.3) + check(220, 100, 1.0),
  22: () => check(100, 150, 1.4) + check(205, 150, 1.4), 23: () => ballotBox(110, 175, 1.0) + star(225, 140, 55, "#dc2626", { s: "#991b1b", sw: 4 }),
  24: () => ballotBox(110, 175, 1.0) + coin(225, 130, 40) + cross(225, 130, 36), 25: () => R(105, 120, 90, 90, "#b45309", { rx: 10 }) + R(105, 80, 90, 50, "#92400e", { rx: 10 }) + R(110, 205, 14, 50, "#78350f") + R(176, 205, 14, 50, "#78350f") + arrow(40, 170, 90, 170, COL.green),
  26: () => ballotBox(110, 175, 1.0) + person(225, 235, 1.4, COL.green), 27: () => coin(105, 170, 48) + calendar(205, 160, 0.8, "", COL.blue),
};
function amendCard(n) { const f = AMEND[n]; if (!f) return null; const lab = n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" }[n % 10] || "th"));
  return svg(bg("#fffbeb") + f() + R(14, 14, 86, 46, COL.navy, { rx: 23 }) + T(57, 47, lab, 28, COL.white)); }
// ── the three branches / levels / chambers ──
function branchCard(which) {
  const cols = [["L", 60, () => dome(0, 10, 0.55)], ["E", 150, () => house(0, 10, 0.6, "#94a3b8")], ["J", 240, () => scales(0, 0, 0.5)]];
  let b = bg("#f8fafc") + R(30, 240, 240, 18, "#78716c", { rx: 6 }) + P("M150 238 V200 M60 200 H240 M60 200 V170 M150 200 V170 M240 200 V170", "none", { s: "#78716c", sw: 8 });
  cols.forEach(c => { const lit = which === c[0]; b += Cc(c[1], 110, 54, lit ? "#fed7aa" : "#e5e7eb", { s: lit ? COL.lit : COL.line, sw: lit ? 7 : 4 }) + G("translate(" + c[1] + " 115)", c[2]()); });
  if (which === "C") b += arrow(100, 60, 200, 60, COL.lit) + arrow(200, 165, 100, 165, COL.lit) + P("M150 52 a6 6 0 1 1 0.1 0", "none");
  return svg(b);
}
function levelCard(which) { const ring = (r, k, f) => Cc(150, 150, r, which === k ? f : "#f3f4f6", { s: which === k ? COL.lit : COL.line, sw: which === k ? 8 : 4 });
  return svg(bg("#f8fafc") + ring(125, "federal", "#fed7aa") + ring(85, "state", "#fdba74") + ring(45, "local", "#fb923c") + star(150, 40, 14, which === "federal" ? COL.red : COL.line) + G("translate(150 150) scale(0.5)", house(0, 10, 1, which === "local" ? COL.red : "#9ca3af"))); }
function chamberCard(n) {   // one seat dot per member, in rows of an arc — drawn as two dotted paths (red / blue) to stay small
  const rows = n > 200 ? 9 : 5, per = []; let tot = 0, placed = 0; for (let r = 0; r < rows; r++) { const rad = 50 + r * (95 / rows); per.push(rad); tot += rad; }
  const d = ["", ""]; per.forEach((rad, r) => { const k = r === rows - 1 ? n - placed : Math.round(n * rad / tot); for (let i = 0; i < k; i++) { const a = Math.PI - (i + 0.5) * Math.PI / k; d[i % 2] += "M" + num(150 + rad * Math.cos(a)) + " " + num(220 - rad * Math.sin(a)) + "h0"; } placed += k; });
  const w = n > 200 ? 7.2 : 11.2;
  return svg(bg("#eef2ff") + P(d[0], "none", { s: COL.red, sw: w }) + P(d[1], "none", { s: COL.navy, sw: w }) + R(110, 230, 80, 30, "#78716c", { rx: 6 })); }
// ── a person with no true likeness: a badge, never an invented face (plan §6.2) ──
const BADGE = { "Squanto": ["S", "#15803d", () => P("M150 230 V160 M150 200 q-30 -10 -34 -40 M150 185 q30 -10 34 -40", "none", { s: "#15803d", sw: 7 }) + '<ellipse cx="150" cy="140" rx="16" ry="34" fill="#facc15" stroke="#a16207" stroke-width="3"/>'],
  "Sacagawea": ["S", "#b45309", () => P("M70 200 Q150 240 230 200 L220 190 Q150 220 80 190 Z", "#92400e") + P("M150 200 L120 120 M150 200 L180 120", "none", { s: "#78350f", sw: 6 })],
  "Betsy Ross": ["B", "#1e3a8a", () => R(80, 120, 140, 90, COL.white, { s: COL.mute, sw: 2 }) + (() => { let b = R(80, 120, 60, 50, COL.blue); for (let i = 0; i < 13; i++) { const a = i * 2 * Math.PI / 13; b += star(110 + 17 * Math.cos(a), 145 + 17 * Math.sin(a), 3.5); } for (let i = 0; i < 7; i++) b += R(140, 120 + i * 90 / 6.5, 80, 90 / 13, COL.red); return b; })()] };
function badgeCard(id) { const b = BADGE[id]; if (!b) return null; return svg(bg("#f8fafc") + Cc(150, 160, 120, "#ffffff", { s: b[1], sw: 8 }) + b[2]() + T(150, 95, b[0], 40, b[1])); }
function pledgeCard() { return svg(bg("#eef2ff") + flagBody(55, 22, 190) + P("M150 260 C 70 210 70 150 110 150 C 132 150 145 168 150 178 C 155 168 168 150 190 150 C 230 150 230 210 150 260 Z", "#dc2626") + hand(170, 200, 1.0)); }
function anthemCard() { const note = (x, y) => '<ellipse cx="' + x + '" cy="' + y + '" rx="17" ry="12" fill="' + COL.navy + '" transform="rotate(-20 ' + x + ' ' + y + ')"/>' + R(x + 12, y - 70, 6, 70, COL.navy) + P("M" + (x + 18) + " " + (y - 70) + " q 24 10 18 34", "none", { s: COL.navy, sw: 6 });
  return svg(bg("#eef2ff") + flagBody(30, 40, 150) + note(205, 210) + note(250, 190) + note(90, 250)); }

// ── maps (need geo.js) ──
function geoLib() { return (typeof HoweUS !== "undefined" && HoweUS.geo) || (typeof window !== "undefined" && window.HoweGeo) || null; }
function bboxOf(d) { const nums = String(d || "").match(/-?\d+(\.\d+)?/g); if (!nums || nums.length < 4) return null; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i + 1 < nums.length; i += 2) { const x = +nums[i], y = +nums[i + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return [x0, y0, x1, y1]; }
const COLONIES = {}; D.cards.forEach(c => { if (c.deck === "13 Colonies") COLONIES[c.pic.slice(7)] = c.family; });   // keyed by the state ("colony:North Carolina"), not the front ("North Carolina Colony")
function usLayers(statesFill, extra) { const L = geoLib(); const U = L.data.us; let st = ""; for (const n in U.state) st += U.state[n];
  return R(0, 0, U.wh[0], U.wh[1], "#dbeafe") + P(U.neighbours, "#f3f4f6", { s: "#9ca3af", sw: 1.5 }) + P(st, statesFill || "#e5e7eb", { s: "#ffffff", sw: 2 }) + P(U.lakes, "#bfdbfe", { s: "#93c5fd", sw: 1 }) + (extra || ""); }
function colonyCard(name) {
  const L = geoLib(); if (!L || !L.data || !L.data.us) return null; const U = L.data.us; if (!U.state[name] || !COLONIES[name]) return null;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, tint = "";
  for (const n in COLONIES) { const b = bboxOf(U.state[n]); x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]);
    if (n !== name) tint += P(U.state[n], COL.region[COLONIES[n]] + "38", { s: "#ffffff", sw: 2 }); }
  const lb = bboxOf(U.state[name]), lw = Math.max(lb[2] - lb[0], lb[3] - lb[1]);
  const lit = P(U.state[name], COL.region[COLONIES[name]], { s: "#1f2937", sw: 3 }) +   // a speck (Rhode Island, Delaware…) gets a ring so it shows
    (lw < 45 ? Cc((lb[0] + lb[2]) / 2, (lb[1] + lb[3]) / 2, Math.max(28, lw * 0.9), COL.region[COLONIES[name]] + "33", { s: COL.region[COLONIES[name]], sw: 5 }) : "");
  const w = x1 - x0, h = y1 - y0, s = Math.max(w, h) * 1.12, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return svg(usLayers(null, tint + lit), num(cx - s / 2) + " " + num(cy - s / 2) + " " + num(s) + " " + num(s));
}
function pinCard(name) {
  const L = geoLib(); const p = D.pins[name]; if (!L || !L.data || !p) return null;
  if (p[0] === "route") { const pts = p.slice(1); let d = "M" + pts.map(q => num(q[0]) + " " + num(q[1])).join(" L");
    const a = pts[pts.length - 2], b = pts[pts.length - 1];
    const body = usLayers(null, P(d, "none", { s: "#dc2626", sw: 7 }) + arrow(a[0], a[1], b[0], b[1], "#dc2626") + Cc(pts[0][0], pts[0][1], 9, "#dc2626", { s: "#ffffff", sw: 3 }));
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]); const s = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * 1.6, cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
    return svg(body, num(cx - s / 2) + " " + num(Math.max(0, cy - s / 2)) + " " + num(s) + " " + num(s)); }
  const [frame, x, y] = p;
  const mark = (r, k) => Cc(x, y, r * 1.55, "#ffffff", { s: "#dc2626", sw: 3 * k }) + star(x, y, r, "#dc2626", { s: "#ffffff", sw: 2 * k });
  if (frame === "us" || frame === "hi") { const U = L.data.us; const s = frame === "hi" ? 170 : 360; const vx = Math.max(0, Math.min(U.wh[0] - s, x - s / 2)), vy = Math.max(0, Math.min(U.wh[1] - s, y - s / 2));
    return svg(usLayers(null, mark(frame === "hi" ? 13 : 26, s / 360)), num(vx) + " " + num(vy) + " " + s + " " + s); }
  const W = L.data.world; const s = 300; const vx = Math.max(0, Math.min(W.wh[0] - s, x - s / 2)), vy = Math.max(0, Math.min(W.wh[1] - s, y - s / 2));
  return svg(R(0, 0, W.wh[0], W.wh[1], "#dbeafe") + P(W.land, "#e5e7eb", { s: "#9ca3af", sw: 1.2 }) + mark(20, 0.8), num(vx) + " " + num(vy) + " " + s + " " + s);
}

// ── the notebook's maps (USNB part 2; her "Yes, build maps" 2026-11-18): outlines a child colors and labels — no place or
// battle names are printed on them, only numbers the page asks about. colonyMap() = the 13 colonies, white, numbered 1–13
// north to south (COLONY_ORDER), the rest of the coast pale; battleMap(names) = the named pins as numbered circles in the order
// given, on the U.S. map when every pin is in the lower 48, else on the world map (pinsWorld puts Pearl Harbor and the U.S.
// pins there). A number that won't fit inside its colony, and every battle number, sits out on a leader line (rules below).
// o.w = the width the page shows it at (px), so the numbers print the same size on every map. null without geo.js.
const COLONY_ORDER = ["New Hampshire", "Massachusetts", "Rhode Island", "Connecticut", "New York", "New Jersey", "Pennsylvania", "Delaware",
  "Maryland", "Virginia", "North Carolina", "South Carolina", "Georgia"];
function ringsOf(d) { return String(d || "").split("M").slice(1).map(r => { const n = r.match(/-?\d+(\.\d+)?/g) || [], pts = []; for (let i = 0; i + 1 < n.length; i += 2) pts.push([+n[i], +n[i + 1]]); return pts; }).filter(r => r.length > 2); }
function inRings(rings, x, y) { let inside = false;
  rings.forEach(r => { for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside; } });
  return inside; }
function edgeDist(rings, x, y) { let m = 1e9;
  rings.forEach(r => { for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
    const t = L ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)) : 0, ex = a[0] + t * dx - x, ey = a[1] + t * dy - y; m = Math.min(m, ex * ex + ey * ey); } });
  return Math.sqrt(m); }
function poleOf(rings) {   // the inside point farthest from the border (where a number fits best): a coarse grid, then a fine one
  const b = bboxOf(rings.map(r => r.map(p => p.join(" ")).join(" ")).join(" ")); let best = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2, -1];
  const scan = (x0, y0, x1, y1, n) => { for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * j / n;
    if (inRings(rings, x, y)) { const d = edgeDist(rings, x, y); if (d > best[2]) best = [x, y, d]; } } };
  scan(b[0], b[1], b[2], b[3], 24); const sx = (b[2] - b[0]) / 24, sy = (b[3] - b[1]) / 24; scan(best[0] - sx, best[1] - sy, best[0] + sx, best[1] + sy, 8);
  return best; }
// numbers (hub check 2026-11-18: leaders crossed — 2 / 3 off New England read as each other's): every number either sits inside its
// own place, or out in open space on a leader line from a dot at its own place, and then — on every map — no two leaders cross, a
// leader passes over no other land or number, and each pulled-out circle is nearer its own place than any other numbered place.
// items: [{x, y (the place), fixed: true + lx, ly, r (a number inside its place) | r, cands: [{lx, ly, r?, ax, ay (the leader's dot), cost}]}]
function segX(a, b, c, d) { const o = (p, q, s) => (q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]);
  return o(c, d, a) * o(c, d, b) < 0 && o(a, b, c) * o(a, b, d) < 0; }
function segPt(a, b, p) { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0;
  return Math.hypot(a[0] + t * dx - p[0], a[1] + t * dy - p[1]); }
function solveNums(items, gap) {
  const free = items.filter(it => !it.fixed), fixed = items.filter(it => it.fixed);
  const clash = (c, p) => Math.hypot(c.lx - p.lx, c.ly - p.ly) < c.r + p.r + gap ||
    (p.ax != null && segPt([p.ax, p.ay], [p.lx, p.ly], [c.lx, c.ly]) < c.r + gap) || (p.ax != null && Math.hypot(c.lx - p.ax, c.ly - p.ay) < c.r + gap) ||
    (c.ax != null && segPt([c.ax, c.ay], [c.lx, c.ly], [p.lx, p.ly]) < p.r + gap) ||
    (c.ax != null && p.ax != null && segX([c.ax, c.ay], [c.lx, c.ly], [p.ax, p.ay], [p.lx, p.ly]));
  const run = order => { const placed = fixed.slice(), pick = []; let total = 0;
    for (const it of order) { const c = it.cands.find(q => placed.every(p => !clash(Object.assign({ r: it.r }, q), p))); if (!c) return null;
      const got = Object.assign({ r: it.r }, c); placed.push(got); pick.push([it, got]); total += c.cost; }
    return { pick, total }; };
  const orders = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  if (free.length <= 6) { const perm = (a, k) => { if (k === a.length) { orders.push(a.slice()); return; } for (let i = k; i < a.length; i++) { [a[k], a[i]] = [a[i], a[k]]; perm(a, k + 1); [a[k], a[i]] = [a[i], a[k]]; } }; perm(free.slice(), 0); }
  else { orders.push(free.slice(), free.slice().reverse(), free.slice().sort((a, b) => a.cands.length - b.cands.length));
    for (let i = 0; i < 400; i++) { const a = free.slice(); for (let j = a.length - 1; j > 0; j--) { const k = Math.floor(rnd() * (j + 1)); [a[j], a[k]] = [a[k], a[j]]; } orders.push(a); } }
  let best = null; orders.forEach(o => { const s = run(o); if (s && (!best || s.total < best.total - 1e-9)) best = s; });
  if (best) best.pick.forEach(([it, c]) => { it.lx = c.lx; it.ly = c.ly; it.ax = c.ax; it.ay = c.ay; it.r = c.r; });
  else free.forEach(it => { const c = it.cands[0] || { lx: it.x, ly: it.y, ax: null, ay: null }; it.lx = c.lx; it.ly = c.ly; it.ax = c.ax; it.ay = c.ay; it.r = c.r || it.r; });   // never expected
  return items; }
// one <g> per number: leader (to the circle's edge), its dot, the circle, the number
function numMarks(items, sw) { return items.map((it, i) => { let g = "";
    if (it.ax != null) { const a = Math.atan2(it.ly - it.ay, it.lx - it.ax); g += P("M" + num(it.ax) + " " + num(it.ay) + " L" + num(it.lx - it.r * Math.cos(a)) + " " + num(it.ly - it.r * Math.sin(a)), "none", { s: "#1f2937", sw: sw * 0.8 }); }
    if (it.ax != null) g += Cc(it.ax, it.ay, it.rd, it.pin ? "#dc2626" : "#1f2937", { s: "#ffffff", sw: Math.min(sw * 0.6, it.rd * 0.5) });
    return "<g>" + g + Cc(it.lx, it.ly, it.r, "#ffffff", { s: it.pin ? "#dc2626" : "#1f2937", sw: sw * 1.1 }) + T(it.lx, it.ly + it.r * 0.36, String(i + 1), num(it.r * 1.05), "#1f2937") + "</g>"; }).join(""); }
function fitBox(b, aspect, frame) {   // grow [x0,y0,x1,y1] to the page's aspect (w/h), kept inside the frame where it can be
  let w = b[2] - b[0], h = b[3] - b[1]; if (w / h < aspect) w = h * aspect; else h = w / aspect;
  w = Math.min(w, frame[0]); h = Math.min(h, frame[1]); if (w / h < aspect) h = w / aspect; else w = h * aspect;
  const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, x0 = Math.max(0, Math.min(frame[0] - w, cx - w / 2)), y0 = Math.max(0, Math.min(frame[1] - h, cy - h / 2));
  return [x0, y0, x0 + w, y0 + h]; }
function clipD(d, vb) {   // keep only the outlines that reach into the view (a cropped map stays small to print and send)
  return String(d || "").split("M").slice(1).filter(r => { const b = bboxOf(r); return b && b[2] >= vb[0] && b[0] <= vb[2] && b[3] >= vb[1] && b[1] <= vb[3]; }).map(r => "M" + r).join(""); }
function mapOut(body, vb, wpx) { const w = vb[2] - vb[0], h = vb[3] - vb[1];
  return svg(body, num(vb[0]) + " " + num(vb[1]) + " " + num(w) + " " + num(h), Math.round(wpx), Math.round(wpx * h / w)); }
function colonyMap(o) {
  o = o || {}; const L = geoLib(); if (!L || !L.data || !L.data.us) return null; const U = L.data.us; if (COLONY_ORDER.some(n => !U.state[n])) return null;
  const all = COLONY_ORDER.map(n => U.state[n]).join(" "), b = bboxOf(all), pad = 14;
  const vb = fitBox([b[0] - pad, b[1] - pad, b[2] + pad + 26, b[3] + pad], o.aspect || 0.72, U.wh), wpx = o.w || 330, k = (vb[2] - vb[0]) / wpx, r = 11 * k;
  let st = ""; for (const n in U.state) if (COLONY_ORDER.indexOf(n) < 0) st += clipD(U.state[n], vb);
  const land = Object.keys(U.state).map(n => { const rg = ringsOf(U.state[n]); return { n, rg, b: bboxOf(U.state[n]) }; });
  const onLand = (x, y) => land.some(s => x >= s.b[0] && x <= s.b[2] && y >= s.b[1] && y <= s.b[3] && inRings(s.rg, x, y));
  const crossesLand = (a, z, own) => land.some(s => s.n !== own && Math.max(a[0], z[0]) >= s.b[0] && Math.min(a[0], z[0]) <= s.b[2] && Math.max(a[1], z[1]) >= s.b[1] && Math.min(a[1], z[1]) <= s.b[3] &&
    (inRings(s.rg, z[0], z[1]) || s.rg.some(rr => rr.some((q, i) => segX(a, z, q, rr[(i + 1) % rr.length])))));
  const RIM = [[0, 0]].concat([...Array(16).keys()].map(i => [Math.cos(i * Math.PI / 8), Math.sin(i * Math.PI / 8)]));
  const overOwn = (x, y, rr, c) => {   // how much of the circle lies on its own colony (-1 = off the map, or other land under it or within an outline's width)
    if (x - rr < vb[0] || x + rr > vb[2] || y - rr < vb[1] || y + rr > vb[3]) return -1; const clear = rr + 1.6 * k;
    if (land.some(s => s.n !== c.n && x + clear >= s.b[0] && x - clear <= s.b[2] && y + clear >= s.b[1] && y - clear <= s.b[3] && (inRings(s.rg, x, y) || edgeDist(s.rg, x, y) < clear))) return -1;
    let own = 0; for (const q of RIM) if (inRings(c.rg, x + q[0] * rr, y + q[1] * rr)) own++;
    return own; };
  const col = COLONY_ORDER.map(n => { const rg = ringsOf(U.state[n]); return { n, rg, b: bboxOf(U.state[n]), p: poleOf(rg) }; });
  const items = col.map(c => {   // a number fits inside its colony if a circle of at least 0.75 r does (MA, CT, NJ, MD just shrink a little)
    if (c.p[2] >= r * 0.75 * 1.05) return { x: c.p[0], y: c.p[1], fixed: true, lx: c.p[0], ly: c.p[1], r: Math.min(r, c.p[2] / 1.05), ax: null };
    const rd = Math.min(r * 0.28, c.p[2] * 0.75), anchors = [[c.p[0], c.p[1]]];   // the leader's dot: anywhere well inside the colony
    for (let i = 0; i <= 14; i++) for (let j = 0; j <= 14; j++) { const x = c.b[0] + (c.b[2] - c.b[0]) * i / 14, y = c.b[1] + (c.b[3] - c.b[1]) * j / 14; if (inRings(c.rg, x, y) && edgeDist(c.rg, x, y) >= rd) anchors.push([x, y]); }
    const cands = [], st = r * 0.25;
    // nearer its own colony than any other; only where no such spot exists (Delaware: Cape May and Maryland's coast fence in its
    // short Atlantic shore) the rule loosens in steps (tol) — the leader and its dot inside the colony then say whose number it is
    for (let tol = 0; tol <= r * 1.2 + 1e-9 && !cands.length; tol += r * 0.3)
    for (let x = c.b[0] - 4.5 * r; x <= c.b[2] + 4.5 * r; x += st) for (let y = c.b[1] - 4.5 * r; y <= c.b[3] + 4.5 * r; y += st) {
      const dOwn = inRings(c.rg, x, y) ? 0 : edgeDist(c.rg, x, y); if (dOwn > 4 * r || col.some(o => o !== c && edgeDist(o.rg, x, y) <= dOwn - tol)) continue;
      for (const rr of [r, r * 0.85, r * 0.75]) {   // full size first; a little smaller only where the coast is tight
        const own = overOwn(x, y, rr, c); if (own < 0 || own > 7) continue;   // in the sea, or partly over its own colony — never on other land
        const A = anchors.slice().sort((p, q) => Math.hypot(p[0] - x, p[1] - y) - Math.hypot(q[0] - x, q[1] - y)).find(a => Math.hypot(a[0] - x, a[1] - y) > rr + rd * 2 && !crossesLand(a, [x, y], c.n));
        if (A) { cands.push({ lx: x, ly: y, r: rr, ax: A[0], ay: A[1], tol, cost: Math.hypot(A[0] - x, A[1] - y) + own * r * 0.75 + (r - rr) * 4 }); break; } } }
    cands.sort((p, q) => p.cost - q.cost);
    return { x: c.p[0], y: c.p[1], r, rd, cands: cands.slice(0, 200) }; });
  solveNums(items, r * 0.3);
  const body = R(vb[0], vb[1], vb[2] - vb[0], vb[3] - vb[1], "#e0f2fe") + P(clipD(U.neighbours, vb), "#f3f4f6", { s: "#cbd5e1", sw: 1.2 * k }) + P(st, "#f3f4f6", { s: "#cbd5e1", sw: 1.2 * k }) +
    P(clipD(U.lakes, vb), "#e0f2fe", { s: "#93c5fd", sw: 0.8 * k }) + P(all, "#ffffff", { s: "#1f2937", sw: 1.6 * k }) + numMarks(items, 1.6 * k);
  return mapOut(body, vb, wpx);
}
function battleMap(names, o) {
  o = o || {}; const L = geoLib(); if (!L || !L.data) return null;
  const pts = (names || []).map(n => D.pins[n]).filter(p => p && p[0] !== "route"); if (!pts.length || pts.length !== (names || []).length) return null;
  const us = pts.every(p => p[0] === "us"), wpx = o.w || 700, aspect = o.aspect || 1.7;
  const xy = us ? pts.map(p => [p[1], p[2]]) : (names || []).map((n, i) => pts[i][0] === "world" ? [pts[i][1], pts[i][2]] : (D.pinsWorld || {})[n]);
  if (xy.some(p => !p)) return null;
  const frame = us ? L.data.us.wh : L.data.world.wh; let b = [1e9, 1e9, -1e9, -1e9];
  xy.forEach(p => { b = [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])]; });
  const pad = us ? 70 : 60; const vb = fitBox([b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad], aspect, frame), k = (vb[2] - vb[0]) / wpx, r = 11 * k;
  const gap = r * 0.3, rds = xy.map((p, i) => Math.max(r * 0.08, Math.min(r * 0.32, 0.45 * Math.min(...xy.map((q, j) => j === i ? 1e9 : Math.hypot(p[0] - q[0], p[1] - q[1]))))));
  const items = xy.map((p, i) => {   // every battle number sits out on a leader from its red dot; nearer its own dot than any other
    const cands = [];
    for (let j = 0; j <= 12; j++) for (let s = 0; s < 36; s++) { const d = r * (1.8 + 0.55 * j), a = s * Math.PI / 18, x = p[0] + d * Math.cos(a), y = p[1] + d * Math.sin(a);
      if (x - r < vb[0] || x + r > vb[2] || y - r < vb[1] || y + r > vb[3]) continue;
      if (xy.some((q, k) => k !== i && (Math.hypot(x - q[0], y - q[1]) < r + rds[k] + gap || Math.hypot(x - q[0], y - q[1]) < d + 0.3 * Math.min(Math.hypot(p[0] - q[0], p[1] - q[1]), r) ||
        (segPt(p, [x, y], q) < rds[k] + gap * 0.5 && (x - p[0]) * (q[0] - p[0]) + (y - p[1]) * (q[1] - p[1]) > 0)))) continue;   // (a leader heading away from a next-door dot is fine)
      cands.push({ lx: x, ly: y, ax: p[0], ay: p[1], cost: d + r * 0.12 * (1 + Math.sin(a)) }); }
    cands.sort((u, v) => u.cost - v.cost);
    return { x: p[0], y: p[1], r, rd: rds[i], pin: true, cands }; });
  solveNums(items, gap);
  let base;
  if (us) { const U = L.data.us; let st = ""; for (const n in U.state) st += clipD(U.state[n], vb);
    base = R(vb[0], vb[1], vb[2] - vb[0], vb[3] - vb[1], "#e0f2fe") + P(clipD(U.neighbours, vb), "#f3f4f6", { s: "#cbd5e1", sw: 1.2 * k }) + P(st, "#ffffff", { s: "#9ca3af", sw: 1.2 * k }) + P(clipD(U.lakes, vb), "#e0f2fe", { s: "#93c5fd", sw: 0.8 * k }); }
  else { const W = L.data.world; base = R(vb[0], vb[1], vb[2] - vb[0], vb[3] - vb[1], "#e0f2fe") + P(clipD(W.land, vb), "#ffffff", { s: "#6b7280", sw: 1.1 * k }); }
  return mapOut(base + numMarks(items, 1.6 * k), vb, wpx);
}

// ── the API ──
const BY = {}; D.cards.forEach(c => { BY[c.deck + "\u0001" + c.name] = c; });
function card(deck, name) { return BY[deck + "\u0001" + name] || null; }
function photo(id) { const P2 = (typeof window !== "undefined" && window.HoweUSPics) || (typeof HoweUS !== "undefined" && HoweUS.pics) || null; return (P2 && P2[id]) || null; }
function text(spec) {   // a drawn picture's SVG text (photos have none)
  if (!spec) return null; const i = spec.indexOf(":"), k = i < 0 ? spec : spec.slice(0, i), a = i < 0 ? "" : spec.slice(i + 1);
  switch (k) {
    case "flag": return flag(); case "pledge": return pledgeCard(); case "anthem": return anthemCard();
    case "holiday": return HOLIDAY[a] ? svg(HOLIDAY[a]()) : null; case "icon": return ICON[a] ? svg(ICON[a]()) : null;
    case "amend": return amendCard(+a); case "branch": return branchCard(a); case "level": return levelCard(a); case "chamber": return chamberCard(+a);
    case "badge": return badgeCard(a); case "colony": return colonyCard(a); case "pin": return pinCard(a);
  }
  return null;
}
function pic(deck, name) { const c = card(deck, name); return c ? c.pic || null : null; }
function svgFor(deck, name) { const p = pic(deck, name); if (!p) return null; if (p.indexOf("photo:") === 0) return photo(p.slice(6)); return uri(text(p)); }
function creditFor(deck, name) { const p = pic(deck, name); if (!p) return ""; if (p.indexOf("photo:") === 0) { const c = D.credits[p]; return c ? c.line : ""; }
  if (/^(colony|pin):/.test(p)) return D.credits.map.line; return D.credits.drawing.line; }
const HoweUS = { version: D.v, data: D, unit: D.unit, stages: D.stages, decks: D.decks, cards: D.cards, card, pic, text, svg: svgFor, credit: creditFor,
  credits: D.credits, uscis: D.uscis, colors: COL, geo: null, pics: null, holidays: Object.keys(HOLIDAY), icons: Object.keys(ICON), amendIcons: Object.keys(AMEND).map(Number), badges: Object.keys(BADGE),
  colonyMap, battleMap, colonyOrder: COLONY_ORDER };   // USNB part 2: the notebook's maps
if (typeof window !== "undefined") { window.HoweUS = HoweUS; window._haLazy_us = true; }   // _haLazy_us: haLazyReady("us") (USPATH)
if (typeof module !== "undefined" && module.exports) module.exports = HoweUS;
