import {json,fail,requireUser,id} from "../../_lib.js";
export async function onRequestGet(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 const {results}=await c.env.DB.prepare("SELECT p.id,p.title,p.body,p.created_at AS createdAt,u.display_name AS author FROM family_posts p LEFT JOIN users u ON u.id=p.user_id WHERE p.family_id=? ORDER BY p.created_at DESC LIMIT 100").bind(u.family_id).all();
 return json({posts:results});
}
export async function onRequestPost(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 let b;try{b=await c.request.json()}catch{return fail("Ungültige Anfrage")}
 const title=String(b.title||"").trim(),body=String(b.body||"").trim();
 if(!title||title.length>120||!body||body.length>3000)return fail("Titel und Nachricht sind erforderlich (max. 120 bzw. 3000 Zeichen).");
 await c.env.DB.prepare("INSERT INTO family_posts(id,family_id,user_id,title,body,created_at) VALUES(?,?,?,?,?,?)").bind(id(),u.family_id,u.user_id,title,body,Date.now()).run();
 return json({ok:true},201);
}

export async function onRequestDelete(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 let b;try{b=await c.request.json()}catch{return fail("Ungültige Anfrage")}
 if(!b.id)return fail("Beitrags-ID fehlt.");
 const r=await c.env.DB.prepare("DELETE FROM family_posts WHERE id=? AND family_id=? AND (user_id=? OR ?='admin')").bind(b.id,u.family_id,u.user_id,u.role).run();
 if(!r.meta.changes)return fail("Beitrag nicht gefunden oder du darfst ihn nicht entfernen.",404);
 return json({ok:true});
}
