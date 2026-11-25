(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const picker = $("picker"), hex = $("hex"), preview = $("preview"), rgb = $("rgb"), hsl = $("hsl");
  const fg = $("foreground"), bg = $("background");
  let current = "#8b9cff";
  const normalize = value => /^#?[0-9a-f]{6}$/i.test(value.trim()) ? "#" + value.trim().replace("#","").toLowerCase() : null;
  function toRgb(value) { const n = parseInt(value.slice(1),16); return {r:n>>16,g:(n>>8)&255,b:n&255}; }
  function toHsl({r,g,b}) {
    r/=255; g/=255; b/=255; const max=Math.max(r,g,b), min=Math.min(r,g,b), delta=max-min;
    let h=0, s=0, l=(max+min)/2;
    if(delta){s=delta/(1-Math.abs(2*l-1));switch(max){case r:h=((g-b)/delta)%6;break;case g:h=(b-r)/delta+2;break;default:h=(r-g)/delta+4;}h*=60;if(h<0)h+=360;}
    return {h:Math.round(h),s:Math.round(s*100),l:Math.round(l*100)};
  }
  function luminance(color) {
    const c=toRgb(color);
    const channels=[c.r,c.g,c.b].map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)});
    return .2126*channels[0]+.7152*channels[1]+.0722*channels[2];
  }
  function contrast(a,b) { const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); }
  function render() {
    const c=toRgb(current), h=toHsl(c);
    picker.value=current;hex.value=current.toUpperCase();preview.style.background=current;
    rgb.value=`rgb(${c.r}, ${c.g}, ${c.b})`;hsl.value=`hsl(${h.h}, ${h.s}%, ${h.l}%)`;
    $("contrastPreview").style.color=fg.value;$("contrastPreview").style.background=bg.value;
    const ratio=contrast(fg.value,bg.value), pass=ratio>=4.5, large=ratio>=3;
    $("contrastResult").innerHTML=`<strong>${ratio.toFixed(2)}:1</strong><span>${pass?"WCAG AA für normalen Text erfüllt":large?"Nur für großen Text ausreichend":"Kontrast zu niedrig"}</span>`;
    $("contrastResult").dataset.pass=String(pass);
  }
  picker.addEventListener("input",()=>{current=picker.value;render()});
  hex.addEventListener("change",()=>{const v=normalize(hex.value);if(!v){MaguExtension.toast("Bitte einen gültigen 6-stelligen HEX-Wert eingeben.");hex.value=current.toUpperCase();return;}current=v;render()});
  $("copyHex").addEventListener("click",()=>MaguExtension.copy(current.toUpperCase()));
  $("randomColor").addEventListener("click",()=>{current="#"+Math.floor(Math.random()*0x1000000).toString(16).padStart(6,"0");render()});
  fg.addEventListener("input",render);bg.addEventListener("input",render);
  function getPalette(){try{const value=JSON.parse(localStorage.getItem("maguspace-colorlab")||"[]");return Array.isArray(value)?value.filter(x=>normalize(x)):[]}catch{return []}}
  function paintPalette(){
    const palette=getPalette();
    $("palette").innerHTML=palette.length?palette.map(color=>`<button class="palette-swatch" type="button" data-color="${color}" title="${color}" style="--swatch:${color}"><span>${color.toUpperCase()}</span></button>`).join(""):'<p class="muted-small">Noch keine Farben gespeichert.</p>';
    $("palette").querySelectorAll("[data-color]").forEach(button=>button.addEventListener("click",()=>{current=button.dataset.color;render()}));
  }
  $("saveColor").addEventListener("click",()=>{const list=getPalette();if(!list.includes(current))list.push(current);try{localStorage.setItem("maguspace-colorlab",JSON.stringify(list.slice(-24)));paintPalette();MaguExtension.toast("Farbe gespeichert.")}catch{MaguExtension.toast("Lokaler Speicher ist nicht verfügbar.")}});
  $("clearPalette").addEventListener("click",()=>{localStorage.removeItem("maguspace-colorlab");paintPalette()});
  render();paintPalette();
})();