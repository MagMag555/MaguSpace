import {json,fail,requireUser,canAccessSpace} from "../../_lib.js";
export async function onRequestPost(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 let b;try{b=await c.request.json()}catch{return fail("Ungültige Anfrage")}
 if(!b.id)return fail("Space-ID fehlt.");
 const s=await canAccessSpace(c.env.DB,u,b.id);if(!s)return fail("Space nicht gefunden oder kein Zugriff.",404);
 const current=await c.env.DB.prepare("SELECT owner_id FROM spaces WHERE id=?").bind(b.id).first();
 if(current.owner_id!==u.user_id)return fail("Nur der Besitzer kann diesen Space bearbeiten.",403);
 if(b.name!==undefined){
  const name=String(b.name).trim();if(!name||name.length>50)return fail("Ungültiger Name.");
  await c.env.DB.prepare("UPDATE spaces SET name=?,visibility=? WHERE id=?").bind(name,b.visibility==="family"?"family":"personal",b.id).run();
 }
 if(b.config!==undefined){
  const cfg=JSON.stringify(b.config);if(cfg.length>12000)return fail("Space-Konfiguration ist zu groß.");
  await c.env.DB.prepare("UPDATE spaces SET config=? WHERE id=?").bind(cfg,b.id).run();
 }
 return json({ok:true});
}