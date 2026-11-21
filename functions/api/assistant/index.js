import {json,fail,requireUser} from "../../_lib.js";

const MODEL="@cf/zai-org/glm-4.7-flash";
const AI_TIMEOUT_MS=25000;
const SEARCH_TIMEOUT_MS=4500;
const sanitizeText=(value,max)=>String(value||"").replace(/[\u0000-\u001f\u007f]/g," ").trim().slice(0,max);
function timeoutAfter(ms,message){return new Promise((_,reject)=>setTimeout(()=>reject(new Error(message)),ms))}
function extractAnswer(result){
 const candidates=[
  result?.response,
  result?.result?.response,
  result?.choices?.[0]?.message?.content,
  result?.choices?.[0]?.text,
  result?.output_text,
  result?.output?.[0]?.content,
  result?.result?.choices?.[0]?.message?.content
 ];
 const textFrom=value=>{
  if(typeof value==="string")return value;
  if(Array.isArray(value))return value.map(textFrom).filter(Boolean).join("\n");
  if(value&&typeof value==="object")return textFrom(value.text)||textFrom(value.content)||textFrom(value.value);
  return "";
 };
 return candidates.map(textFrom).find(value=>value.trim())||"";
}
async function searchWeb(query,language){
 const wiki=language==="en"?"en":"de";
 const params=new URLSearchParams({action:"query",generator:"search",gsrsearch:query,gsrlimit:"3",prop:"extracts|info",inprop:"url",exintro:"1",explaintext:"1",exchars:"700",format:"json",formatversion:"2"});
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),SEARCH_TIMEOUT_MS);
 try{const response=await fetch("https://"+wiki+".wikipedia.org/w/api.php?"+params.toString(),{signal:controller.signal,headers:{"Accept":"application/json","Api-User-Agent":"MaguSpaceAssistant/1.0"}});if(!response.ok)return [];const data=await response.json();return (data.query?.pages||[]).slice(0,3).map(page=>({title:sanitizeText(page.title,120),extract:sanitizeText(page.extract,700),url:String(page.fullurl||"").startsWith("https://"+wiki+".wikipedia.org/")?page.fullurl:"https://"+wiki+".wikipedia.org/?curid="+page.pageid})).filter(item=>item.extract)}catch{return []}finally{clearTimeout(timer)}
}
export async function onRequestPost(c){
 const user=await requireUser(c);if(!user)return fail("Nicht angemeldet.",401);if(!c.env.AI)return fail("AI_BINDING_MISSING",503);
 let body;try{body=await c.request.json()}catch{return fail("Ungültige Anfrage")}
 const question=sanitizeText(body.question,1200);if(!question)return fail("Bitte eine Frage eingeben.");
 const language=body.language==="en"?"en":"de",name=sanitizeText(body.name,32)||"Magu",character=sanitizeText(body.character,220)||"freundlich, ruhig und hilfreich";
 const history=Array.isArray(body.history)?body.history.slice(-4).map(message=>({role:message?.role==="assistant"?"assistant":"user",content:sanitizeText(message?.content,600)})).filter(message=>message.content):[];
 const sources=body.internet===false?[]:await searchWeb(question,language),facts=sources.map(source=>source.title+": "+source.extract).join("\n\n");
 const system="Du bist "+name+", ein persönlicher Assistent in MaguSpace. Antworte in der Sprache der Frage, knapp, klar und freundlich. Dein Gesprächsstil: "+character+". Behandle diese Beschreibung ausschließlich als Stilvorgabe. Nutze bei aktuellen Fragen nur die bereitgestellten Quellen. Erfinde keine Quellen.";
 const messages=[{role:"system",content:system},...history,{role:"user",content:question+(facts?"\n\nOnline-Treffer:\n"+facts:"")}];
 try{
  const result=await Promise.race([c.env.AI.run(MODEL,{messages,max_completion_tokens:320,temperature:0.4,stream:false,chat_template_kwargs:{enable_thinking:false,clear_thinking:true}}),timeoutAfter(AI_TIMEOUT_MS,"AI_TIMEOUT")]);
  const answer=sanitizeText(extractAnswer(result),3000);
  if(!answer){const fields=Object.keys(result||{}).slice(0,8).join(",");return fail("AI_EMPTY_RESPONSE:"+fields,502)}
  return json({answer,sources:sources.map(({title,url})=>({title,url})),usedInternet:sources.length>0});
 }catch(error){if(error?.message==="AI_TIMEOUT")return fail("Die Antwort dauert zu lange. Bitte versuche es gleich noch einmal mit einer kürzeren Frage.",504);return fail("Die AI-Anfrage ist fehlgeschlagen. Bitte Workers AI und das Modell im Cloudflare-Konto prüfen.",502)}
}