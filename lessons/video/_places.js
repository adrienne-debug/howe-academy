/* Where each friend lives: a quiet, still place behind the story, and a plain page of the same colour for the tracing part.
 * To change a background, change only its entry here. A letter with no entry keeps the night sky.
 *   top, low: the page colour, top to bottom   ink: words and the traced letter   hi: the hop and the last word   floor: the band the words sit on
 *   scene(ctx, a): one or two still things, in the 1080 square, kept away from the hop (left side) and the floating sounds (top right). */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(); else (root.LETTERS = root.LETTERS || {})._places = make(); })(this, function () {
  "use strict";
  function floor(ctx, y, bend, c, edge) { ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(540, y - bend, 1080, y); ctx.lineTo(1080, 1080); ctx.lineTo(0, 1080); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(540, y - bend, 1080, y); ctx.lineWidth = 6; ctx.strokeStyle = edge; ctx.stroke(); }
  function fern(ctx, x, y, h, lean, c) {   // one frond, leaning
    ctx.save(); ctx.translate(x, y); ctx.rotate(lean); ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineCap = "round"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-12, -h / 2, 0, -h); ctx.stroke();
    for (var i = 1; i <= 7; i++) { var u = i / 7.6, w = 62 * (1 - u * 0.75), yy = -h * u, xx = -24 * u * (1 - u); [-1, 1].forEach(function (s) { ctx.save(); ctx.translate(xx, yy); ctx.rotate(s * 1.0); ctx.beginPath(); ctx.ellipse(0, -w / 2, 11, w / 2, 0, 0, 7); ctx.fill(); ctx.restore(); }); } ctx.restore(); }
  function oval(ctx, x, y, rx, ry, c, rot) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, 7); ctx.fillStyle = c; ctx.fill(); }
  function hill(ctx, x0, x1, top, base, c) { ctx.beginPath(); ctx.moveTo(x0, base); ctx.quadraticCurveTo((x0 + x1) / 2, top * 2 - base, x1, base); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); }
  function cloud(ctx, x, y, k, c) { [[0, 0, 60, 34], [-44, 10, 40, 26], [46, 10, 42, 26], [-8, -22, 38, 32]].forEach(function (o) { oval(ctx, x + o[0] * k, y + o[1] * k, o[2] * k, o[3] * k, c); }); }
  function shape(ctx, d, fill, line, w) { var p = new (ctx.canvas && typeof Path2D === "undefined" ? require("@napi-rs/canvas").Path2D : Path2D)(d); if (fill) { ctx.fillStyle = fill; ctx.fill(p); } if (line) { ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = "round"; ctx.strokeStyle = line; ctx.stroke(p); } }
  return {
    // Dill's den: a cave with a dirt floor and a fern. Apricot.
    D: { top: "#fff0df", low: "#fbdcbd", ink: "#4a2412", hi: "#b3340a", guide: "rgba(110,55,20,.13)", dash: "rgba(110,55,20,.6)",
      scene: function (ctx) {
        ctx.beginPath(); ctx.rect(0, 0, 1080, 1080); ctx.moveTo(48, 900); ctx.lineTo(48, 420); ctx.bezierCurveTo(48, 90, 230, 30, 540, 30); ctx.bezierCurveTo(850, 30, 1032, 90, 1032, 420); ctx.lineTo(1032, 900); ctx.closePath(); ctx.fillStyle = "#efc7a0"; ctx.fill("evenodd");
        fern(ctx, 962, 812, 300, -0.12, "#c5cba0"); fern(ctx, 985, 812, 220, 0.3, "#d2d6b0");
        floor(ctx, 800, 14, "#f3cda6", "#e3b384"); } },
    // Nia's kitchen: a table, and a swirly doodle on a napkin pinned to the wall. Mint.
    N: { top: "#e8f6ee", low: "#c3e4d3", ink: "#17402f", hi: "#b3340a", guide: "rgba(20,70,50,.13)", dash: "rgba(20,70,50,.6)",
      scene: function (ctx) {
        ctx.save(); ctx.translate(925, 500); ctx.rotate(0.07); ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#a9d2bd"; ctx.lineWidth = 5; ctx.beginPath(); ctx.rect(-88, -88, 176, 176); ctx.fill(); ctx.stroke(); ctx.setLineDash([10, 9]); ctx.lineWidth = 3; ctx.strokeRect(-74, -74, 148, 148); ctx.setLineDash([]);
        ctx.beginPath(); for (var i = 0; i <= 90; i++) { var u = i / 90 * Math.PI * 6, r = 4 + u * 2.7; if (i) ctx.lineTo(r * Math.cos(u), 4 + r * Math.sin(u)); else ctx.moveTo(r, 4); } ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.strokeStyle = "#8fbfd6"; ctx.stroke(); ctx.beginPath(); ctx.arc(0, -80, 8, 0, 7); ctx.fillStyle = "#e39a7c"; ctx.fill(); ctx.restore();
        floor(ctx, 792, 0, "#f0dcb8", "#d9bc8a"); } },
    // Ebby's shelf, with an egg in its cup. Butter yellow.
    E: { top: "#fffbe6", low: "#fdefb8", ink: "#3f3413", hi: "#b3340a", guide: "rgba(90,75,20,.13)", dash: "rgba(90,75,20,.6)",
      scene: function (ctx) { oval(ctx, 930, 672, 46, 60, "#fffdf6"); ctx.lineWidth = 4; ctx.strokeStyle = "#e6d291"; ctx.stroke(); shape(ctx, "M878 690 Q930 716 982 690 Q978 748 944 756 L944 772 L970 790 L890 790 L916 772 L916 756 Q882 748 878 690 Z", "#bcd8e6", "#9dc0d1", 4); floor(ctx, 792, 0, "#ecd2a4", "#cfae76"); } },
    // Finn's field, with a bit of fence. Sky blue.
    F: { top: "#edf7fe", low: "#cbe5f7", ink: "#17324a", hi: "#a92f08", guide: "rgba(25,60,95,.13)", dash: "rgba(25,60,95,.6)",
      scene: function (ctx) { shape(ctx, "M820 676 H1080 M820 738 H1080", null, "#f7fbfe", 17); [856, 944, 1032].forEach(function (x) { shape(ctx, "M" + (x - 17) + " 800 V650 L" + x + " 628 L" + (x + 17) + " 650 V800 Z", "#f7fbfe", "#b9d3e4", 3); }); floor(ctx, 796, 14, "#cfe3ae", "#aecb84"); } },
    // Pom floats up where the clouds are puffs. Periwinkle.
    P: { top: "#f1f2ff", low: "#d5daf9", ink: "#272a5c", hi: "#a92f08", guide: "rgba(40,45,105,.13)", dash: "rgba(40,45,105,.6)",
      scene: function (ctx) { cloud(ctx, 935, 560, 1.15, "#ffffff"); cloud(ctx, 800, 742, 0.7, "#fafaff"); floor(ctx, 800, 14, "#e6e8fd", "#b9c0ee"); } },
    // The queen's big bed for Quilla. Lilac.
    Q: { top: "#f7f1fc", low: "#e6d8f3", ink: "#3b2357", hi: "#a92f08", guide: "rgba(65,35,95,.13)", dash: "rgba(65,35,95,.6)",
      scene: function (ctx) { shape(ctx, "M130 800 V470 C130 250 330 170 540 170 C750 170 950 250 950 470 V800 Z", "#ddcaee", "#c9b0e0", 6); [130, 950].forEach(function (x) { shape(ctx, "M" + x + " 800 V450", null, "#cdb4e3", 34); oval(ctx, x, 424, 30, 30, "#cdb4e3"); }); floor(ctx, 796, 10, "#fbf5ff", "#cdb4e3"); } },
    // Kiki's woods, with her kite. Lime.
    K: { top: "#fafbe4", low: "#e6edb9", ink: "#30370f", hi: "#a92f08", guide: "rgba(65,75,20,.13)", dash: "rgba(65,75,20,.6)",
      scene: function (ctx) { hill(ctx, 560, 1240, 640, 830, "#d9e3a6"); hill(ctx, -200, 420, 690, 830, "#dfe8b0"); ctx.save(); ctx.translate(-806, 20); shape(ctx, "M940 262 C980 330 900 360 940 430", null, "#c9b98c", 4); shape(ctx, "M940 96 L1004 170 L940 262 L876 170 Z", "#f3b9a4", "#dd9179", 4); shape(ctx, "M940 96 V262 M876 170 H1004", null, "#dd9179", 3); ctx.restore(); floor(ctx, 800, 14, "#d3de9c", "#b4c274"); } },
    // Sully on the sand in the morning sun. Coral.
    S: { top: "#fff1ec", low: "#fbd2c6", ink: "#57221b", hi: "#a3280a", guide: "rgba(120,50,40,.12)", dash: "rgba(120,50,40,.6)",
      scene: function (ctx) { oval(ctx, 180, 760, 118, 118, "#ffd98a"); hill(ctx, 520, 1300, 690, 830, "#f6c9ae"); floor(ctx, 808, 18, "#f8dcb4", "#e3bd8a"); } },
    // Lola's lawn, with a lemon tree. Leaf green.
    L: { top: "#f1f9e9", low: "#cfe8bd", ink: "#1f3d1c", hi: "#a92f08", guide: "rgba(35,75,30,.13)", dash: "rgba(35,75,30,.6)",
      scene: function (ctx) { shape(ctx, "M930 800 V560", null, "#c0a37c", 26); [[930, 470, 92], [872, 520, 62], [990, 520, 62]].forEach(function (o) { oval(ctx, o[0], o[1], o[2], o[2] * 0.9, "#a9d08f"); }); [[884, 478], [940, 430], [984, 500], [916, 536]].forEach(function (o) { oval(ctx, o[0], o[1], 17, 13, "#f7dd6b", 0.4); }); floor(ctx, 800, 16, "#c0dfa6", "#97c27a"); } },
    // Hattie and Hal's hill, with their house. Rose.
    H: { top: "#fff0f3", low: "#f8d3dc", ink: "#4d1f30", hi: "#a3280a", guide: "rgba(105,40,60,.12)", dash: "rgba(105,40,60,.6)",
      scene: function (ctx) { hill(ctx, 640, 1330, 650, 830, "#f0c3cf"); shape(ctx, "M892 712 V600 L954 540 L1016 600 V712 Z", "#fffaf6", "#dba0b0", 4); shape(ctx, "M876 606 L954 530 L1032 606", null, "#d58fa2", 14); shape(ctx, "M936 712 V662 a18 18 0 0 1 36 0 V712 Z", "#d58fa2"); floor(ctx, 806, 14, "#f6dcc6", "#dfb795"); } },
    // Mo's meadow at sunrise, with two mushrooms. Gold.
    M: { top: "#fff8e3", low: "#fdd9a6", ink: "#3f2c12", hi: "#a92f08", guide: "rgba(95,65,20,.13)", dash: "rgba(95,65,20,.6)",
      scene: function (ctx) { floor(ctx, 800, 14, "#dbe5ae", "#b7c67c"); [[930, 822, 1], [1004, 838, 0.7]].forEach(function (m) { ctx.save(); ctx.translate(m[0], m[1]); ctx.scale(m[2], m[2]); shape(ctx, "M-16 0 L-12 -62 H12 L16 0 Z", "#fffaf0", "#d9c69c", 3); shape(ctx, "M-58 -56 C-50 -128 50 -128 58 -56 Q0 -40 -58 -56 Z", "#eda58d", "#cf7f66", 4); oval(ctx, -20, -86, 9, 7, "#fff6ea"); oval(ctx, 18, -78, 8, 6, "#fff6ea"); ctx.restore(); }); } },
    // Jem's bit of sea, with seaweed. Aqua.
    J: { top: "#e6f8f9", low: "#b5e2e8", ink: "#0f3c49", hi: "#a3280a", guide: "rgba(15,75,90,.13)", dash: "rgba(15,75,90,.6)",
      scene: function (ctx) { [[900, 300], [946, 210], [990, 260]].forEach(function (g, i) { shape(ctx, "M" + g[0] + " 806 q-34 -" + g[1] / 6 + " 0 -" + g[1] / 3 + " t0 -" + g[1] / 3 + " t0 -" + g[1] / 3, null, i === 1 ? "#a5d3b6" : "#8fc7a8", 20); }); floor(ctx, 800, 16, "#f3e3bd", "#d8c08c"); } },
    // Ria's race past the rocks. Rust.
    R: { top: "#fff1e8", low: "#f3c8b0", ink: "#4c1f12", hi: "#96240a", guide: "rgba(105,45,25,.13)", dash: "rgba(105,45,25,.6)",
      scene: function (ctx) { shape(ctx, "M838 806 q8 -86 74 -92 q62 -4 84 92 Z", "#d9a48c", "#c18a71", 4); shape(ctx, "M952 806 q6 -138 76 -140 q58 0 72 140 Z", "#e2b29b", "#c18a71", 4); floor(ctx, 800, 16, "#f6dcc2", "#dcae8a"); } },
    // Yara's yellow yard, with the barn.
    Y: { top: "#fffde8", low: "#f7eb9d", ink: "#40390a", hi: "#a92f08", guide: "rgba(90,80,15,.13)", dash: "rgba(90,80,15,.6)",
      scene: function (ctx) { shape(ctx, "M846 800 V640 L876 590 L944 556 L1012 590 L1042 640 V800 Z", "#e9a898", "#cf8170", 4); shape(ctx, "M906 800 V690 H982 V800 M906 690 L982 800 M982 690 L906 800", "#f3c3b6", "#fff3ea", 6); floor(ctx, 800, 16, "#dfe3a0", "#c0c673"); } },
    // Val's valley: two green hills with room for the road. Vanilla.
    V: { top: "#fffaf0", low: "#f3e0c0", ink: "#3b2b16", hi: "#a92f08", guide: "rgba(80,60,30,.16)", dash: "rgba(80,60,30,.65)",
      scene: function (ctx) { shape(ctx, "M0 820 V300 Q130 190 300 236 L540 760 L780 236 Q950 190 1080 300 V820 Z", "#c5dfb0"); hill(ctx, -240, 330, 560, 830, "#b3d39b"); hill(ctx, 750, 1320, 560, 830, "#b3d39b"); floor(ctx, 800, 12, "#d3e6bd", "#a5c98a"); } },
    // Tad's camp, with a tree. Orchid.
    T: { top: "#fcf2fc", low: "#efd2ef", ink: "#41204a", hi: "#a3280a", guide: "rgba(80,35,90,.13)", dash: "rgba(80,35,90,.6)",
      scene: function (ctx) { [[968, 800, 1], [1050, 800, 0.72]].forEach(function (k) { ctx.save(); ctx.translate(k[0], k[1]); ctx.scale(k[2], k[2]); shape(ctx, "M0 0 V-60", null, "#b79a86", 18); shape(ctx, "M0 -300 L62 -190 H34 L82 -96 H50 L98 -40 H-98 L-50 -96 H-82 L-34 -190 H-62 Z", "#b5cfa6"); ctx.restore(); }); floor(ctx, 796, 14, "#dbe6bd", "#b5c78a"); } },
    // Zuzu's hall: a zigzag along the wall and the blue coat on its hook. Stone.
    Z: { top: "#faf8f4", low: "#e0d9cb", ink: "#33291a", hi: "#a92f08", guide: "rgba(70,55,35,.13)", dash: "rgba(70,55,35,.6)",
      scene: function (ctx) { var d = "M-20 770"; for (var x = 10, i = 0; x <= 1110; x += 30, i++) d += " L" + x + " " + (i % 2 ? 770 : 744); shape(ctx, d, null, "#cfc3ae", 9); shape(ctx, "M938 432 V452", null, "#b59f7f", 12); shape(ctx, "M900 456 Q938 476 976 456 L1026 500 L1006 566 L984 552 V690 H892 V552 L870 566 L850 500 Z", "#a9c1e2", "#88a4cb", 4); shape(ctx, "M938 470 V690", null, "#88a4cb", 4); floor(ctx, 800, 0, "#ead7b8", "#cfb48a"); } },
    // Bo's puddle, with a bucket. Bright blue.
    B: { top: "#e9f4fd", low: "#b9d8f2", ink: "#132c4d", hi: "#96240a", guide: "rgba(20,50,90,.13)", dash: "rgba(20,50,90,.6)",
      scene: function (ctx) { shape(ctx, "M868 678 q66 -96 132 0", null, "#9fb4c9", 7); shape(ctx, "M860 676 H1008 L990 800 H878 Z", "#f7d98c", "#d9b45c", 4); floor(ctx, 796, 0, "#dfe6ea", "#b9c6cf"); oval(ctx, 540, 806, 330, 24, "#a8cdea"); } },
    // Addie under the apple tree: one big apple. Apple green.
    A: { top: "#f4fbe6", low: "#cbe9a4", ink: "#213a10", hi: "#a3280a", guide: "rgba(45,80,20,.13)", dash: "rgba(45,80,20,.6)",
      scene: function (ctx) { shape(ctx, "M946 812 C880 836 846 774 862 720 C876 676 920 676 946 696 C972 676 1016 676 1030 720 C1046 774 1012 836 946 812 Z", "#f0a390", "#d98471", 4); shape(ctx, "M946 694 Q944 664 958 646", null, "#a8865f", 8); shape(ctx, "M954 664 Q984 634 1014 650 Q996 680 954 664 Z", "#a9d08f"); floor(ctx, 806, 16, "#bfe092", "#97c468"); } },
    // Cam's cozy corner, with his cup. Carrot.
    C: { top: "#fff5e6", low: "#fcd3a2", ink: "#48270a", hi: "#a3280a", guide: "rgba(105,60,15,.13)", dash: "rgba(105,60,15,.6)",
      scene: function (ctx) { shape(ctx, "M992 716 q58 -6 54 34 q-6 34 -64 30", null, "#a9cbd8", 14); shape(ctx, "M864 694 H1000 L986 800 H878 Z", "#c9e1ea", "#a3c6d4", 4); shape(ctx, "M872 726 H992", null, "#e9f4f8", 8); floor(ctx, 798, 0, "#f2c9a0", "#dba573"); } },
    // Izzy's garden, with an inchworm on a leaf. Violet.
    I: { top: "#f4f1fd", low: "#cdc3f0", ink: "#2c2057", hi: "#a3280a", guide: "rgba(50,35,95,.13)", dash: "rgba(50,35,95,.6)",
      scene: function (ctx) { shape(ctx, "M900 806 Q914 700 880 610", null, "#a3c79a", 12); shape(ctx, "M898 712 Q960 620 1062 660 Q1010 750 898 712 Z", "#b9d9ae", "#9cc28f", 4); shape(ctx, "M930 676 q14 -2 22 -14 q14 -34 32 -4 q8 14 26 10", null, "#f2d98c", 17); oval(ctx, 1012, 666, 11, 11, "#f2d98c"); floor(ctx, 802, 16, "#d7e6c4", "#aecb98"); } },
    // Ollie's bit of water, with an octopus peeking out. Water blue.
    O: { top: "#ecf8fd", low: "#a9d9ec", ink: "#0d3547", hi: "#96240a", guide: "rgba(15,65,90,.13)", dash: "rgba(15,65,90,.6)",
      scene: function (ctx) { [[-1, 0], [1, 0], [-1, 1], [1, 1]].forEach(function (k) { var u = k[0], v = k[1] * 44; shape(ctx, "M" + (940 + u * 50) + " 830 q" + u * (26 + v) + " -10 " + u * (30 + v) + " -52 q" + u * 2 + " -26 " + u * 22 + " -18", null, "#dc9c8c", 22); shape(ctx, "M" + (940 + u * 50) + " 830 q" + u * (26 + v) + " -10 " + u * (30 + v) + " -52 q" + u * 2 + " -26 " + u * 22 + " -18", null, "#f0bcae", 15); }); shape(ctx, "M868 830 V726 Q872 640 940 640 Q1008 640 1012 726 V830 Z", "#f0bcae", "#dc9c8c", 4); oval(ctx, 918, 728, 7, 9, "#8c5247"); oval(ctx, 962, 728, 7, 9, "#8c5247"); shape(ctx, "M926 752 Q940 764 954 752", null, "#8c5247", 5); var d = "M-10 800"; for (var x = -10; x < 1090; x += 90) d += " q22 -26 45 0 t45 0"; shape(ctx, d + " V1090 H-10 Z", "#bfe3f0", "#8fc5da", 5); } },
    // Upsy out in the rain, under two clouds. Rainy grey.
    U: { top: "#f4f6f8", low: "#cfd8e1", ink: "#232f3d", hi: "#96240a", guide: "rgba(40,55,75,.13)", dash: "rgba(40,55,75,.6)",
      scene: function (ctx) { cloud(ctx, 150, 210, 1.1, "#ffffff"); cloud(ctx, 950, 480, 1, "#ffffff"); floor(ctx, 808, 14, "#d9e5cf", "#b3c6a4"); } },
    // Willa and a whale at sunset. Pink sky.
    W: { top: "#fef1f6", low: "#f3c6d8", ink: "#4a1733", hi: "#96240a", guide: "rgba(100,30,65,.12)", dash: "rgba(100,30,65,.6)",
      scene: function (ctx) { shape(ctx, "M844 830 Q850 706 960 700 Q1060 700 1100 800 V830 Z", "#bccbe2", "#9db0cc", 4); oval(ctx, 900, 764, 6, 7, "#566a8a"); shape(ctx, "M950 690 Q944 640 916 640 M950 690 Q956 640 984 640", null, "#a9cfe0", 9); var d = "M-10 808"; for (var x = -10; x < 1090; x += 120) d += " q30 -20 60 0 t60 0"; shape(ctx, d + " V1090 H-10 Z", "#cfe6f0", "#a5cbdc", 5); } },
    // Rex's playroom, with two blocks. Teal.
    X: { top: "#ecf8f5", low: "#b3dcd3", ink: "#103a35", hi: "#96240a", guide: "rgba(15,70,62,.13)", dash: "rgba(15,70,62,.6)",
      scene: function (ctx) { [[880, 706, "#f0b8a6", "#d99482"], [976, 706, "#f6dc97", "#dcbb66"], [926, 610, "#b4cbe8", "#8fadd3"]].forEach(function (b) { shape(ctx, "M" + b[0] + " " + b[1] + " h90 v92 h-90 Z", b[2], b[3], 4); shape(ctx, "M" + (b[0] + 16) + " " + (b[1] + 16) + " h58 v60 h-58 Z", null, b[3], 3); }); floor(ctx, 800, 0, "#ecd6b2", "#d0b184"); } }
  };
});
