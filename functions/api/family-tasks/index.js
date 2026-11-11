import {json,fail,requireUser,id} from "../../_lib.js";
export async function onRequestGet(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 const {results}=await c.env.DB.prepare("SELECT t.id,t.title,t.done,t.created_at AS createdAt,u.display_name AS creator FROM family_tasks t LEFT JOIN users u ON u.id=t.creator_id WHERE t.family_id=? ORDER BY t.done ASC,t.created_at DESC LIMIT 200").bind(u.family_id).all();
 return json({tasks:results});
}
export async function onRequestPost(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 let b;try{b=await c.request.json()}catch{return fail("Ungültige Anfrage")}
 const title=String(b.title||"").trim();if(!title||title.length>160)return fail("Aufgabe muss 1–160 Zeichen lang sein.");
 const now=Date.now();await c.env.DB.prepare("INSERT INTO family_tasks(id,family_id,creator_id,title,done,created_at,updated_at) VALUES(?,?,?,?,0,?,?)").bind(id(),u.family_id,u.user_id,title,now,now).run();
 return json({ok:true},201);
}
export async function onRequestPut(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 let b;try{b=await c.request.json()}catch{return fail("Ungültige Anfrage")}
 if(!b.id||typeof b.done!=="boolean")return fail("Ungültige Aufgabenänderung.");
 const r=await c.env.DB.prepare("UPDATE family_tasks SET done=?,updated_at=? WHERE id=? AND family_id=?").bind(b.done?1:0,Date.now(),b.id,u.family_id).run();
 if(!r.meta.changes)return fail("Aufgabe nicht gefunden.",404);
 return json({ok:true});
}

export async function onRequestDelete(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 let b;try{b=await c.request.json()}catch{return fail("Ungültige Anfrage")}
 if(!b.id)return fail("Aufgaben-ID fehlt.");
 const r=await c.env.DB.prepare("DELETE FROM family_tasks WHERE id=? AND family_id=?").bind(b.id,u.family_id).run();
 if(!r.meta.changes)return fail("Aufgabe nicht gefunden.",404);
 return json({ok:true});
}
