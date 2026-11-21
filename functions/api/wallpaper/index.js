import {json,fail,requireUser,canAccessSpace} from "../../_lib.js";
const validImage=value=>typeof value==="string"&&value.length<=350000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(value);
async function getOwnedSpace(db,user,spaceId){
 const space=await db.prepare("SELECT id,owner_id FROM spaces WHERE id=? AND family_id=?").bind(spaceId,user.family_id).first();
 if(!space)return {error:fail("Space nicht gefunden.",404)};
 if(space.owner_id!==user.user_id)return {error:fail("Nur der Space-Besitzer kann das Wallpaper ändern.",403)};
 return {space};
}
export async function onRequestGet(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 const spaceId=new URL(c.request.url).searchParams.get("spaceId");if(!spaceId)return fail("Space-ID fehlt.");
 const space=await canAccessSpace(c.env.DB,u,spaceId);if(!space)return fail("Space nicht gefunden oder kein Zugriff.",404);
 const saved=await c.env.DB.prepare("SELECT image,blur FROM space_wallpapers WHERE space_id=?").bind(spaceId).first();
 return json(saved||{image:null,blur:0});
}
export async function onRequestPost(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 let b;try{b=await c.request.json()}catch{return fail("Ungültige Anfrage")}
 const spaceId=String(b.spaceId||"");if(!spaceId)return fail("Space-ID fehlt.");
 const found=await getOwnedSpace(c.env.DB,u,spaceId);if(found.error)return found.error;
 if(!validImage(b.image))return fail("Bild fehlt, ist zu groß oder kein JPEG.");
 const blur=Math.max(0,Math.min(24,Math.round(Number(b.blur)||0)));
 await c.env.DB.prepare("INSERT INTO space_wallpapers(space_id,image,blur,updated_at) VALUES(?,?,?,?) ON CONFLICT(space_id) DO UPDATE SET image=excluded.image,blur=excluded.blur,updated_at=excluded.updated_at").bind(spaceId,b.image,blur,Date.now()).run();
 return json({ok:true,blur},201);
}
export async function onRequestDelete(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 let b;try{b=await c.request.json()}catch{return fail("Ungültige Anfrage")}
 const spaceId=String(b.spaceId||"");if(!spaceId)return fail("Space-ID fehlt.");
 const found=await getOwnedSpace(c.env.DB,u,spaceId);if(found.error)return found.error;
 await c.env.DB.prepare("DELETE FROM space_wallpapers WHERE space_id=?").bind(spaceId).run();
 return json({ok:true});
}