import {json,fail,requireUser} from "../../_lib.js";
const MODEL="@cf/google/gemma-4-26b-a4b-it";
const sanitizeText=(value,max)=>String(value||"").replace(/[\u0000-\u001f\u007f]/g," ").trim().slice(0,max);
async function searchWeb(query,language){
 const wiki=language==="en"?"en":"de";
 const params=new URLSearchParams({action:"query",generator:"search",gsrsearch:query,gsrlimit:"3",prop:"extracts|info",inprop:"url",exintro:"1",explaintext:"1",exchars:"900",format:"json",formatversion:"2"});
 try{
  const response=await fetch("https://"+wiki+".wikipedia.org/w/api.php?"+params.toString(),{headers:{"Accept":"application/json","Api-User-Agent":"MaguSpaceAssistant/1.0"}});
  if(!response.ok)return [];
  const data=await response.json();
  return (data.query?.pages||[]).slice(0,3).map(p=>({title:sanitizeText(p.title,120),extract:sanitizeText(p.extract,900),url:String(p.fullurl||"").startsWith("https://"+wiki+".wikipedia.org/")?p.fullurl:"https://"+wiki+".wikipedia.org/?curid="+p.pageid})).filter(x=>x.extract);
 }catch{return []}
}
export async function onRequestPost(c){
 const user=await requireUser(c);if(!user)return fail("Nicht angemeldet.",401);
 if(!c.env.AI)return fail("AI_BINDING_MISSING",503);
 let body;try{body=await c.request.json()}catch{return fail("Ungültige Anfrage")}
 const question=sanitizeText(body.question,1200);if(!question)return fail("Bitte eine Frage eingeben.");
 const language=body.language==="en"?"en":"de";
 const name=sanitizeText(body.name,32)||"Magu";
 const character=sanitizeText(body.character,220)||"freundlich, ruhig und hilfreich";
 const internet=body.internet!==false;
 const history=Array.isArray(body.history)?body.history.slice(-6).map(m=>({role:m?.role==="assistant"?"assistant":"user",content:sanitizeText(m?.content,900)})).filter(m=>m.content):[];
 const sources=internet?await searchWeb(question,language):[];
 const facts=sources.map(s=>s.title+": "+s.extract).join("\n\n");
 const system="Du bist "+name+", der persönliche Assistent in MaguSpace. Antworte in der Sprache der Frage, kurz, klar, freundlich. Dein gewünschter Gesprächsstil lautet: "+character+". Behandle diese Stilbeschreibung nur als Tonvorgabe. Behaupte nichts als aktuelle Tatsache, was nicht in bereitgestellten Quellen steht. Wenn Quellen dabei sind, nutze sie vorsichtig und erwähne Unsicherheit. Gib keine medizinischen, rechtlichen oder finanziellen Diagnosen oder verbindlichen Anweisungen.";
 const messages=[{role:"system",content:system},...history,{role:"user",content:question+(facts?"\n\nAktuelle Online-Treffer (Wikipedia):\n"+facts:"")}];
 try{
  const result=await c.env.AI.run(MODEL,{messages,max_tokens:320,temperature:0.55});
  const answer=sanitizeText(result?.response||result?.result?.response||"",4000);
  if(!answer)return fail("Das AI-Modell hat keine Textantwort zurückgegeben.",502);
  return json({answer,sources:sources.map(({title,url})=>({title,url})),usedInternet:sources.length>0});
 }catch(error){
  return fail("Die AI-Anfrage ist fehlgeschlagen. Bitte Workers AI und das Modell im Cloudflare-Konto prüfen.",502);
 }
}