import {json,fail,requireUser,id,canAccessSpace} from "../../_lib.js";
export async function onRequestGet(c){const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);const {results}=await c.env.DB.prepare("SELECT id,name,visibility,config,owner_id AS ownerId FROM spaces WHERE family_id=? AND (owner_id=? OR visibility='family') ORDER BY created_at").bind(u.family_id,u.user_id).all();return json({spaces:results})}
export async function onRequestPost(c){const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);let b;try{b=await c.request.json()}catch{return fail("Ungültige Anfrage")}const name=String(b.name||"").trim();if(!name||name.length>50)return fail("Space-Name muss 1–50 Zeichen lang sein.");const visibility=b.visibility==="family"?"family":"personal";const sid=id();await c.env.DB.prepare("INSERT INTO spaces(id,family_id,owner_id,name,visibility,config,created_at) VALUES(?,?,?,?,?,'{}',?)").bind(sid,u.family_id,u.user_id,name,visibility,Date.now()).run();return json({ok:true,id:sid},201)}
export async function onRequestPut(c){const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);let b;try{b=await c.request.json()}catch{return fail("Ungültige Anfrage")}const s=await canAccessSpace(c.env.DB,u,b.id);if(!s)return fail("Space nicht gefunden oder kein Zugriff.",404);const current=await c.env.DB.prepare("SELECT owner_id FROM spaces WHERE id=?").bind(b.id).first();if(current.owner_id!==u.user_id)return fail("Nur der Besitzer kann diesen Space bearbeiten.",403);if(b.name!==undefined){const name=String(b.name).trim();if(!name||name.length>50)return fail("Ungültiger Name.");await c.env.DB.prepare("UPDATE spaces SET name=?,visibility=? WHERE id=?").bind(name,b.visibility==="family"?"family":"personal",b.id).run()}if(b.config!==undefined){const cfg=JSON.stringify(b.config);if(cfg.length>12000)return fail("Space-Konfiguration ist zu groß.");await c.env.DB.prepare("UPDATE spaces SET config=? WHERE id=?").bind(cfg,b.id).run()}return json({ok:true})}
export async function onRequestDelete(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 let b;try{b=await c.request.json()}catch{return fail("Ungültige Anfrage")}
 const sid=String(b.id||"");if(!sid)return fail("Space-ID fehlt.");
 const space=await c.env.DB.prepare("SELECT id,owner_id FROM spaces WHERE id=? AND family_id=?").bind(sid,u.family_id).first();
 if(!space)return fail("Space nicht gefunden.",404);
 if(space.owner_id!==u.user_id)return fail("Nur der Besitzer kann diesen Space entfernen.",403);
 await c.env.DB.prepare("DELETE FROM spaces WHERE id=? AND family_id=? AND owner_id=?").bind(sid,u.family_id,u.user_id).run();
 return json({ok:true});
}
