// 🧭 ONESETUP (2026-12-27): index.html as it was before the one set-up's block. Tests that check "no other line names this" read it.
// A tree without the block comes back as it is.
exports.out = function (s) {
  const A = "// ONESETUP_START", B = "// ONESETUP_END\n", i = s.indexOf(A), j = s.indexOf(B, i);
  return (i < 0 || j < 0 ? s : s.slice(0, i) + s.slice(j + B.length)).replace('if(typeof wvOpen==="function") wvOpen(); else svyOpen();', "svyOpen();").replace('"book-units","book-contents",', '"book-units",');
};
exports.controlChain = "2026-12-31g";
