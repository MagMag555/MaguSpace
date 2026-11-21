import {json,fail,requireUser,id} from "../../_lib.js";
export async function onRequestGet(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 const {results}=await c.env.DB.prepare("SELECT p.id,p.body,p.place,p.lat,p.lon,p.image,p.created_at AS createdAt,u.display_name AS author,CASE WHEN p.user_id=? OR ?='admin' THEN 1 ELSE 0 END AS canDelete,COUNT(l.user_id) AS likes,MAX(CASE WHEN l.user_id=? THEN 1 ELSE 0 END) AS liked FROM map_posts p JOIN users u ON u.id=p.user_id LEFT JOIN map_likes l ON l.post_id=p.id WHERE p.family_id=? GROUP BY p.id ORDER BY p.created_at DESC LIMIT 100").bind(u.user_id,u.role,u.user_id,u.family_id).all();
 return json({posts:results.map(p=>({...p,liked:!!p.liked}))});
}
export async function onRequestPost(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 let b;try{b=await c.request.json()}catch{return fail("Ungültige Anfrage")}
 const body=String(b.body||"").trim(),place=String(b.place||"").trim(),image=typeof b.image==="string"?b.image:"";
 if(body.length>1500||place.length>120||image.length>400000)return fail("Beitrag, Ort oder Bild ist zu groß.");
 if(!body&&!image)return fail("Text oder Bild ist erforderlich.");
 if(image&&!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(image))return fail("Bildformat nicht unterstützt.");
 const lat=b.lat===null||b.lat===undefined?null:Number(b.lat),lon=b.lon===null||b.lon===undefined?null:Number(b.lon);
 if((lat===null)!==(lon===null)||lat!==null&&(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180))return fail("Ungültiger Standort.");
 const postId=id();await c.env.DB.prepare("INSERT INTO map_posts(id,family_id,user_id,body,place,lat,lon,image,created_at) VALUES(?,?,?,?,?,?,?,?,?)").bind(postId,u.family_id,u.user_id,body,place,lat,lon,image,Date.now()).run();
 return json({ok:true,id:postId},201);
}
export async function onRequestDelete(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 let b;try{b=await c.request.json()}catch{return fail("Ungültige Anfrage")}
 const r=await c.env.DB.prepare("DELETE FROM map_posts WHERE id=? AND family_id=? AND (user_id=? OR ?='admin')").bind(b.id,u.family_id,u.user_id,u.role).run();
 if(!r.meta.changes)return fail("Beitrag nicht gefunden.",404);return json({ok:true});
}