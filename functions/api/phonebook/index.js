import {json,fail,requireUser,id} from "../../_lib.js";
export async function onRequestGet(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 const {results}=await c.env.DB.prepare("SELECT p.user_id AS userId,p.phone,u.display_name AS displayName FROM phonebook p JOIN users u ON u.id=p.user_id WHERE p.family_id=? AND u.active=1 ORDER BY u.display_name COLLATE NOCASE").bind(u.family_id).all();
 return json({entries:results});
}
export async function onRequestPost(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 let b;try{b=await c.request.json()}catch{return fail("Ungültige Anfrage")}
 const phone=String(b.phone||"").trim();
 if(phone.length<7||phone.length>30||!/^[+0-9() .\\/-]+$/.test(phone)||!/[0-9]/.test(phone))return fail("Bitte gib eine gültige Telefonnummer ein.");
 const now=Date.now();
 await c.env.DB.prepare("INSERT INTO phonebook(id,family_id,user_id,phone,updated_at) VALUES(?,?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET phone=excluded.phone,updated_at=excluded.updated_at").bind(id(),u.family_id,u.user_id,phone,now).run();
 return json({ok:true});
}
export async function onRequestDelete(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 await c.env.DB.prepare("DELETE FROM phonebook WHERE user_id=? AND family_id=?").bind(u.user_id,u.family_id).run();
 return json({ok:true});
}
