import {json,fail,requireUser} from "../../../_lib.js";
export async function onRequestPost(c){
 const u=await requireUser(c);if(!u)return fail("Nicht angemeldet.",401);
 let b;try{b=await c.request.json()}catch{return fail("Ungültige Anfrage")}
 if(!b.postId)return fail("Beitrags-ID fehlt.");
 const post=await c.env.DB.prepare("SELECT id FROM map_posts WHERE id=? AND family_id=?").bind(b.postId,u.family_id).first();
 if(!post)return fail("Beitrag nicht gefunden.",404);
 const existing=await c.env.DB.prepare("SELECT user_id FROM map_likes WHERE post_id=? AND user_id=?").bind(b.postId,u.user_id).first();
 if(existing)await c.env.DB.prepare("DELETE FROM map_likes WHERE post_id=? AND user_id=?").bind(b.postId,u.user_id).run();
 else await c.env.DB.prepare("INSERT INTO map_likes(post_id,user_id,created_at) VALUES(?,?,?)").bind(b.postId,u.user_id,Date.now()).run();
 return json({ok:true,liked:!existing});
}