/*
 * test_fixtures/home_files_out.js — 🗂 HOMEFILES (2026-12-27: on the shared families' project, each family's files in its own folder)
 * taken out of this tree, for a test that rebuilds "the app before" from the tree itself. Each change is [the text now, the text
 * before], put back from the bottom up. A tree without HOMEFILES is returned as it is; a change that is no longer found throws.
 *   require("./test_fixtures/home_files_out.js").out(indexSrc)
 */
"use strict";
const INDEX = [["function homeDb(){ if(!homeSiteOn()) return null; const f=window.HA_FAMILY; if(!f.homeRemembered||!f.dbUrl) return null; homeFiles(); try{ return firebase.app().database(f.dbUrl); }catch(e){ return null; } }\n", "function homeDb(){ if(!homeSiteOn()) return null; const f=window.HA_FAMILY; if(!f.homeRemembered||!f.dbUrl) return null; try{ return firebase.app().database(f.dbUrl); }catch(e){ return null; } }\n"], ["// HOMEFILES_START — 🗂 every family's photos, PDFs, recordings and drawings in a folder of its own (her \"go\" on \"a new family gets its own space,\n// with its photos kept apart from everyone else's\", 2026-12-27). Howe, Burris and DeWalt each have a project to themselves, so their files sit in plain\n// folders (pictures/, workbooks/, songs/ …) and stay exactly there: off the home edition this returns false and touches nothing. On the home\n// edition all families share one project, so this one place puts families/<fid>/ in front of every path the app hands to Storage: the eight\n// upload sites today and any added later, without each having to remember. The lock is the project's Storage rules (a login opens only the folder\n// of the family stamped on it by the Add-a-family service, claim \"fam\"); a path that ever missed this would be refused, never land beside\n// another family's. refFromURL (✕ on a file) works from the saved link, so it needs nothing. homeDb calls it, on the same\n// line of initFb that opens the family's database, so files and data always point at the same family.\nfunction homeFiles(){\n  if(!homeSiteOn()||!window.HA_FAMILY.homeRemembered) return false;\n  let st; try{ st=firebase.storage(); }catch(e){ return false; }   // no file storage on this project yet → pictures save the way picStore already falls back\n  if(!st||typeof st.ref!==\"function\") return false; if(st._haFam) return true;\n  const root=\"families/\"+window.HA_FAMILY.familyId+\"/\", ref=st.ref.bind(st);\n  st.ref=function(p){ return ref(root+String(p==null?\"\":p).replace(/^\\/+/,\"\")); }; st._haFam=window.HA_FAMILY.familyId;\n  return true;\n}\n// HOMEFILES_END\n// HOMESITE_END\n", "// HOMESITE_END\n"]];
function out(s) {
  if (s.indexOf("// HOMEFILES_START") < 0) return s;
  for (let i = INDEX.length - 1; i >= 0; i--) {
    const now = INDEX[i][0], before = INDEX[i][1], at = s.indexOf(now);
    if (at < 0 || s.indexOf(now, at + 1) >= 0) throw new Error("home_files_out: change " + i + " not found once: " + now.slice(0, 80));
    s = s.slice(0, at) + before + s.slice(at + now.length);
  }
  return s;
}
module.exports = { out, controlChain: "2026-12-27z" };
