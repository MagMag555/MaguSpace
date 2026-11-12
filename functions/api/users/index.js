import {json,fail,requireUser,hash,validUsername,validPassword,id} from "../../_lib.js";
export async function onRequestGet(c){const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);if(u.role!=="admin")return fail("Keine Berechtigung.",403);const {results}=await c.env.DB.prepare("SELECT id,username,display_name AS displayName,role,active,avatar,profile_accent AS profileAccent FROM users WHERE family_id=? AND active=1 ORDER BY created_at").bind(u.family_id).all();return json({users:results})}
export async function onRequestPost(c){const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);if(u.role!=="admin")return fail("Nur Administratoren dürfen Benutzer anlegen.",403);let b;try{b=await c.request.json()}catch{return fail("Ungültige Anfrage")}if(!validUsername(b.username)||!validPassword(b.password)||!b.displayName)return fail("Benutzername (3–32 Zeichen), Anzeigename und Passwort (mindestens 10 Zeichen) erforderlich.");const exists=await c.env.DB.prepare("SELECT id FROM users WHERE username=?").bind(b.username.toLowerCase()).first();if(exists)return fail("Dieser Benutzername ist bereits vergeben.",409);await c.env.DB.prepare("INSERT INTO users(id,family_id,username,display_name,password_hash,role,active,created_at) VALUES(?,?,?,?,?,?,1,?)").bind(id(),u.family_id,b.username.toLowerCase(),b.displayName.trim(),await hash(b.password),b.role==="admin"?"admin":"member",Date.now()).run();return json({ok:true},201)}
export async function onRequestDelete(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 if(u.role!=="admin")return fail("Keine Berechtigung.",403);
 let b;try{b=await c.request.json()}catch{return fail("Ungültige Anfrage")}
 const targetId=String(b.userId||"");
 if(!targetId||targetId===u.user_id)return fail("Du kannst dein eigenes Konto hier nicht entfernen.");
 const target=await c.env.DB.prepare("SELECT id,role FROM users WHERE id=? AND family_id=? AND active=1").bind(targetId,u.family_id).first();
 if(!target)return fail("Benutzer nicht gefunden.",404);
 if(target.role==="admin"){
  const count=await c.env.DB.prepare("SELECT COUNT(*) AS n FROM users WHERE family_id=? AND role='admin' AND active=1").bind(u.family_id).first();
  if(count.n<=1)return fail("Der letzte Administrator kann nicht entfernt werden.");
 }
 await c.env.DB.batch([
  c.env.DB.prepare("UPDATE users SET active=0 WHERE id=? AND family_id=?").bind(targetId,u.family_id),
  c.env.DB.prepare("DELETE FROM sessions WHERE user_id=?").bind(targetId)
 ]);
 return json({ok:true});
}
