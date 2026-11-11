import {json,fail,requireUser,id} from "../../_lib.js";
export async function onRequestGet(c){const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);const {results}=await c.env.DB.prepare("SELECT id,title,body,created_at AS createdAt,updated_at AS updatedAt FROM notes WHERE family_id=? AND user_id=? ORDER BY updated_at DESC LIMIT 300").bind(u.family_id,u.user_id).all();return json({notes:results})}
export async function onRequestPost(c){const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);let b;try{b=await c.request.json()}catch{return fail("Ungültige Anfrage")}const title=String(b.title||"").trim(),body=String(b.body||"");if(!title||title.length>150||body.length>20000)return fail("Titel oder Inhalt ungültig.");const now=Date.now();if(b.id){const result=await c.env.DB.prepare("UPDATE notes SET title=?,body=?,updated_at=? WHERE id=? AND user_id=? AND family_id=?").bind(title,body,now,b.id,u.user_id,u.family_id).run();if(!result.meta.changes)return fail("Notiz nicht gefunden.",404)}else await c.env.DB.prepare("INSERT INTO notes(id,family_id,user_id,title,body,created_at,updated_at) VALUES(?,?,?,?,?,?,?)").bind(id(),u.family_id,u.user_id,title,body,now,now).run();return json({ok:true},201)}
export async function onRequestDelete(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 let b;try{b=await c.request.json()}catch{return fail("Ungültige Anfrage")}
 if(!b.id)return fail("Notiz-ID fehlt.");
 const result=await c.env.DB.prepare("DELETE FROM notes WHERE id=? AND user_id=? AND family_id=?").bind(b.id,u.user_id,u.family_id).run();
 if(!result.meta.changes)return fail("Notiz nicht gefunden.",404);
 return json({ok:true});
}
