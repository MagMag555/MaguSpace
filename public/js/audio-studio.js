(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const input=$("audioFiles"), tracksEl=$("tracks"), player=$("player"), startInput=$("trimStart"), endInput=$("trimEnd"), volume=$("volume");
  let files=[], buffers=[], selected=0, audioContext=null, objectUrl=null;
  const setStatus = message => $("audioStatus").textContent=message;
  const formatTime = seconds => {const n=Math.max(0,Math.floor(seconds));return Math.floor(n/60)+":"+String(n%60).padStart(2,"0")};
  function updateTracks(){
    tracksEl.innerHTML=files.length?files.map((file,index)=>`<button class="track-row ${index===selected?"selected":""}" type="button" data-track="${index}"><span class="track-number">${index+1}</span><span class="track-name"><strong>${MaguExtension.escape(file.name)}</strong><small>${formatTime(buffers[index]?.duration||0)} · ${(file.size/1048576).toFixed(1)} MB</small></span><span>▶</span></button>`).join(""):'<p class="muted-small">Noch keine Audiodateien geladen.</p>';
    tracksEl.querySelectorAll("[data-track]").forEach(button=>button.addEventListener("click",()=>selectTrack(Number(button.dataset.track))));
    $("previewTrack").disabled=!files.length;$("exportAudio").disabled=!files.length;
  }
  function selectTrack(index){
    selected=index;const file=files[index];if(!file)return;
    if(objectUrl)URL.revokeObjectURL(objectUrl);
    objectUrl=URL.createObjectURL(file);player.src=objectUrl;
    startInput.value="0";endInput.value=(buffers[index].duration).toFixed(2);
    updateTracks();setStatus("Ausgewählt: "+file.name);
  }
  input.addEventListener("change",async()=>{
    const selectedFiles=Array.from(input.files||[]);
    if(!selectedFiles.length)return;
    if(selectedFiles.length>10){MaguExtension.toast("Bitte maximal 10 Dateien gleichzeitig auswählen.");input.value="";return;}
    if(selectedFiles.reduce((sum,file)=>sum+file.size,0)>100*1024*1024){MaguExtension.toast("Die Gesamtauswahl darf höchstens 100 MB groß sein.");input.value="";return;}
    if(selectedFiles.some(file=>!file.type.startsWith("audio/"))){MaguExtension.toast("Bitte nur Audiodateien auswählen.");return;}
    setStatus("Audiodateien werden lokal eingelesen …");
    try{
      const AudioCtx=window.AudioContext||window.webkitAudioContext;
      if(!AudioCtx)throw new Error("Web Audio wird von diesem Browser nicht unterstützt.");
      if(!audioContext)audioContext=new AudioCtx();
      const decoded=[];
      for(const file of selectedFiles){const data=await file.arrayBuffer();decoded.push(await audioContext.decodeAudioData(data));}
      if(decoded.reduce((sum,buffer)=>sum+buffer.duration,0)>1200)throw new Error("Bitte insgesamt höchstens 20 Minuten Audio gleichzeitig bearbeiten, damit der Browser stabil bleibt.");
      files=selectedFiles;buffers=decoded;selected=0;selectTrack(0);
      setStatus(files.length+" Datei(en) bereit. Die Dateien verlassen dein Gerät nicht.");
    }catch(error){files=[];buffers=[];updateTracks();setStatus("Datei konnte nicht gelesen werden: "+error.message);}
  });
  $("previewTrack").addEventListener("click",async()=>{if(!files.length)return;try{await audioContext.resume();const file=files[selected];if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=URL.createObjectURL(file);player.src=objectUrl;player.volume=Math.min(1,Number(volume.value)/100);await player.play()}catch(error){setStatus("Vorschau nicht möglich: "+error.message)}});
  volume.addEventListener("input",()=>{$("volumeValue").textContent=volume.value+" %";player.volume=Math.min(1,Number(volume.value)/100)});
  function makeWav(audioBuffers,trimStart,trimEnd,gain){
    const sampleRate=audioBuffers[0].sampleRate, channels=2;
    const chunks=audioBuffers.map((buffer,index)=>{
      const from=index===0?Math.max(0,Math.min(buffer.duration,trimStart)):0;
      const to=index===0?Math.max(from,Math.min(buffer.duration,trimEnd||buffer.duration)):buffer.duration;
      const first=Math.floor(from*sampleRate), last=Math.floor(to*sampleRate);
      return {buffer,first,last,length:Math.max(0,last-first)};
    }).filter(chunk=>chunk.length>0);
    const totalFrames=chunks.reduce((sum,chunk)=>sum+chunk.length,0);
    if(!totalFrames)throw new Error("Der ausgewählte Schnittbereich ist leer.");
    const dataSize=totalFrames*channels*2, array=new ArrayBuffer(44+dataSize), view=new DataView(array);
    const write=(offset,text)=>{for(let i=0;i<text.length;i++)view.setUint8(offset+i,text.charCodeAt(i))};
    write(0,"RIFF");view.setUint32(4,36+dataSize,true);write(8,"WAVE");write(12,"fmt ");view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,channels,true);view.setUint32(24,sampleRate,true);view.setUint32(28,sampleRate*channels*2,true);view.setUint16(32,channels*2,true);view.setUint16(34,16,true);write(36,"data");view.setUint32(40,dataSize,true);
    let offset=44;
    for(const chunk of chunks){
      const left=chunk.buffer.getChannelData(0),right=chunk.buffer.numberOfChannels>1?chunk.buffer.getChannelData(1):left;
      for(let i=chunk.first;i<chunk.last;i++){
        for(const channel of [left,right]){
          const sample=Math.max(-1,Math.min(1,channel[i]*gain));
          view.setInt16(offset,sample<0?sample*32768:sample*32767,true);offset+=2;
        }
      }
    }
    return new Blob([array],{type:"audio/wav"});
  }
  $("exportAudio").addEventListener("click",()=>{
    try{
      const from=Number(startInput.value),to=Number(endInput.value),duration=buffers[selected].duration;
      if(!Number.isFinite(from)||!Number.isFinite(to)||from<0||to<=from||to>duration)throw new Error("Bitte einen gültigen Start- und Endbereich für den ersten Track eingeben.");
      const ordered=[buffers[selected],...buffers.filter((_,index)=>index!==selected)];
      const blob=makeWav(ordered,from,to,Number(volume.value)/100);
      const href=URL.createObjectURL(blob),link=document.createElement("a");link.href=href;link.download="maguspace-audio-export.wav";document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(href),60000);setStatus("Export erstellt: "+(blob.size/1048576).toFixed(2)+" MB WAV.");
    }catch(error){MaguExtension.toast(error.message)}
  });
  window.addEventListener("beforeunload",()=>{if(objectUrl)URL.revokeObjectURL(objectUrl);if(audioContext)audioContext.close()});
  updateTracks();
})();