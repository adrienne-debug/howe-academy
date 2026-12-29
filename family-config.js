// ── PER-FAMILY DEPLOYMENT CONFIG ────────────────────────────────────────────
// This is the ONLY file that differs between family deployments. Everything a
// deployment needs to know about WHICH family it serves lives here: the family's
// own Firebase project and the starting kid roster. index.html falls back to its
// built-in Howe values if this file is missing, so it can never break the app.
//
// The roster below is only the FIRST-BOOT default — once the family saves names
// in Admin → Settings → Family, the app reads settings/family from their
// database and this list is ignored.
window.HA_FAMILY = {
  familyId: "howe",
  familyName: "Howe Academy",
  sitterName: "Maggie",       // label of the sitter tab; omit for families with no sitter (tab hidden)
  windowText: "School 10:00 AM–4:15 PM", // first-boot schedule-window banner (DB config overrides once saved)
  firebase: {
    apiKey:"AIzaSyC-wxpjLGu9vr1DgMHY0Dd1AFYVdU4-D4g",
    authDomain:"howeacademy.firebaseapp.com",
    databaseURL:"https://howeacademy-default-rtdb.firebaseio.com",
    projectId:"howeacademy",
    storageBucket:"howeacademy.firebasestorage.app",
    messagingSenderId:"581111328425",
    appId:"1:581111328425:web:d3e5f580036fb8898983b8"
  },
  roster: [
    {id:"lincoln", name:"Lincoln", color:"#1e3a5f", badge:"#dbeafe", schoolAge:true},
    {id:"ellis",   name:"Ellis",   color:"#2d5a3d", badge:"#dcfce7", schoolAge:true},
    {id:"lucy",    name:"Lucy",    color:"#5b3a8c", badge:"#ede9fe", schoolAge:true},
    {id:"julian",  name:"Julian",  color:"#c45e1a", badge:"#ffedd5", schoolAge:false} // Pre-K: no 180-day attendance, separate drills track
  ],
  // ── 💬 QUICKFB: whose notes her feedback list can show (fblist.js). The public web settings of each family's own project; that project's
  //    rules are the lock: only the family's sign-in and Adrienne's get in. The list opens messages there and nothing else.
  feedbackFrom: [
    {id:"burris", name:"Melanie", firebase:{ apiKey:"AIzaSyDzZTCmxPSe_9XQ-ZCnVIiZnCd_h0xDbCA", authDomain:"how-academy-burris.firebaseapp.com", databaseURL:"https://how-academy-burris-default-rtdb.firebaseio.com", projectId:"how-academy-burris", appId:"1:796707224599:web:02383042ce55b9ca087052" }},
    {id:"dewalt", name:"Sara", firebase:{ apiKey:"AIzaSyDCQSbxOmwTK36cWB8fwXlNxks-lzseW00", authDomain:"howe-academy-dewalt.firebaseapp.com", databaseURL:"https://howe-academy-dewalt-default-rtdb.firebaseio.com", projectId:"howe-academy-dewalt", appId:"1:658752846441:web:78d5ca6abbbdf6c82b80f8" }}
  ],
  // ── 🌿 Envirothon mirror (MIRROR_SETUP.md §1) — the class project's PUBLIC web config; the rules are the lock ──
  envirothon: {
    firebase: {
      apiKey:      "AIzaSyA0TClq3p_rsTOXrl9NFxQSLsGf6Ao33hc",
      authDomain:  "howe-envirothon.firebaseapp.com",
      databaseURL: "https://howe-envirothon-default-rtdb.firebaseio.com",
      projectId:   "howe-envirothon",
      appId:       "1:381633534809:web:a04576c76290f25b81ca48"
    },
    familyId: "howe",             // sid = howe_lincoln
    classId:  "ms-science-2026",  // Brittany's class
    kids: ["lincoln"]             // mirror only Lincoln
  }
};
