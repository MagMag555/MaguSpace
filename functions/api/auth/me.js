import {json,fail,requireUser} from "../../_lib.js";
export async function onRequestGet(context){
 const u=await requireUser(context);if(!u)return fail("Nicht angemeldet.",401);
 const f=await context.env.DB.prepare("SELECT id,name FROM families WHERE id=?").bind(u.family_id).first();
 const profile=await context.env.DB.prepare("SELECT avatar,profile_accent AS profileAccent FROM users WHERE id=? AND family_id=?").bind(u.user_id,u.family_id).first();
 return json({user:{id:u.user_id,username:u.username,displayName:u.display_name,role:u.role,avatar:profile?.avatar||"",profileAccent:profile?.profileAccent||"#8b9cff"},family:{id:f.id,name:f.name}});
}
