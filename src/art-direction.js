// Three art-directed compositions. Text remains editable, image is a separate layer.
export const autoTemplates = ['Cinema','Editorial Pro','Vitrine'];
export function chooseTemplate(s){return ({cinema:'Cinema',editorial:'Editorial Pro',vitrine:'Vitrine'})[s?.layout]||'Cinema';}
const valid=(x,f)=>/^#[\da-f]{6}$/i.test(x||'')?x:f;
const rgb=x=>x.slice(1).match(/../g).map(v=>parseInt(v,16));
const lum=x=>rgb(x).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
const ink=x=>lum(x)>.179?'#111318':'#ffffff';
const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
function fit(ctx,str,x,y,w,h,max,min,weight,color,leading=1.08){str=String(str||'').trim();if(!str)return 0;let lines=[],size=max;const font='Arial, Helvetica, sans-serif';function wrap(){let out=[],line='';for(const word of str.split(/\s+/)){const t=line?line+' '+word:word;if(ctx.measureText(t).width>w&&line){out.push(line);line=word;}else line=t;while(ctx.measureText(line).width>w&&line.length>1){let i=line.length-1;while(i>1&&ctx.measureText(line.slice(0,i)).width>w)i--;out.push(line.slice(0,i));line=line.slice(i);}}if(line)out.push(line);return out;}for(;size>=min;size-=2){ctx.font=`${weight} ${size}px ${font}`;lines=wrap();if(lines.length*size*leading<=h)break;}size=Math.max(min,size);ctx.font=`${weight} ${size}px ${font}`;lines=wrap();const step=size*leading;const n=Math.max(1,Math.floor(h/step));if(lines.length>n){lines=lines.slice(0,n);while(ctx.measureText(lines[n-1]+'…').width>w&&lines[n-1].length)lines[n-1]=lines[n-1].slice(0,-1);lines[n-1]+='…';}ctx.fillStyle=color;ctx.textAlign='left';ctx.textBaseline='top';lines.forEach((v,i)=>ctx.fillText(v,x,y+i*step));return lines.length*step;}
function rect(ctx,x,y,w,h,r,color){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=color;ctx.fill();}
function cover(ctx,im,x,y,w,h,anchor=.5){const scale=Math.max(w/im.width,h/im.height);ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.drawImage(im,x+(w-im.width*scale)*.5,y+(h-im.height*scale)*anchor,im.width*scale,im.height*scale);ctx.restore();}
function image(src){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(new Error('Imagem indisponível.'));i.src=src;});}
async function logo(ctx,brand,x,y,fg,bg){if(brand.logo){try{const im=await image(brand.logo);const scale=Math.min(170/im.width,92/im.height);const w=im.width*scale,h=im.height*scale;rect(ctx,x,y,w+28,h+28,15,bg);ctx.drawImage(im,x+14,y+14,w,h);return;}catch{}}fit(ctx,brand.name,x,y+12,550,65,38,24,800,fg);}
function cta(ctx,text,x,y,w,accent){if(!text)return;ctx.font='700 34px Arial';const tw=Math.min(w,Math.max(260,ctx.measureText(text).width+125));rect(ctx,x,y,tw,78,39,accent);const fg=ink(accent);fit(ctx,text,x+31,y+23,tw-99,39,34,23,700,fg);ctx.strokeStyle=fg;ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x+tw-60,y+39);ctx.lineTo(x+tw-27,y+39);ctx.lineTo(x+tw-40,y+26);ctx.moveTo(x+tw-27,y+39);ctx.lineTo(x+tw-40,y+52);ctx.stroke();}
export async function drawDirected(ctx,w,h,s,draft,index,brand){
 const tall=h>1500,p=76,top=tall?150:70,bottom=tall?210:78,accent=valid(brand.accent,'#ff6333'),base=valid(brand.background,'#101318'),preferred=valid(brand.foreground,'#ffffff');
 const layout=draft.template, dark='#101319',white='#ffffff',paper='#f4f2ec',darkInk='#15181e';
 const im=s.image?await image(s.image):null;const title=s.title||'',body=s.body||'',tag=s.eyebrow||'',call=s.cta||'';const limit=h-bottom;
 if(layout==='Cinema'){
  ctx.fillStyle=dark;ctx.fillRect(0,0,w,h);if(im)cover(ctx,im,0,0,w,h,.22);else{const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,base);g.addColorStop(1,dark);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);}
  const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(8,10,16,.76)');g.addColorStop(.24,'rgba(8,10,16,0.03)');g.addColorStop(.43,'rgba(8,10,16,.12)');g.addColorStop(.58,'rgba(8,10,16,.89)');g.addColorStop(.8,dark);ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  await logo(ctx,brand,p,top,white,'#ffffff');let y=Math.round(h*(tall?.55:.50));ctx.fillStyle=accent;ctx.fillRect(p,y-28,88,9);y+=fit(ctx,tag.toUpperCase(),p,y,w-2*p,46,29,21,700,contrast(accent,dark)>=4.5?accent:white)+14;
  const ctaY=limit-80;const textEnd=call?ctaY-35:limit;const usable=textEnd-y;const titleH=Math.max(80,Math.floor(usable*.58));y+=fit(ctx,title,p,y,w-2*p,titleH,tall?104:92,38,800,white)+24;
  fit(ctx,body,p,y,w-2*p,Math.max(48,textEnd-y),tall?47:42,26,400,'#e4e7ee',1.22);cta(ctx,call,p,ctaY,w-2*p,accent);
 }else if(layout==='Editorial Pro'){
  ctx.fillStyle=paper;ctx.fillRect(0,0,w,h);await logo(ctx,brand,p,top,darkInk,'#ffffff');const y0=top+132;let y=y0;
  y+=fit(ctx,tag.toUpperCase(),p,y,w-2*p,38,28,20,700,darkInk)+17;
  const photoY=Math.round(h*(tall?.37:.43));const used=fit(ctx,title,p,y,w-2*p,Math.max(90,photoY-y-24),tall?104:88,36,800,darkInk);ctx.fillStyle=accent;ctx.fillRect(p,photoY-12,92,8);
  const photoH=Math.round(h*(tall?.30:.28));ctx.save();ctx.beginPath();ctx.roundRect(p,photoY,w-2*p,photoH,28);ctx.clip();if(im)cover(ctx,im,p,photoY,w-2*p,photoH,.45);else{ctx.fillStyle=base;ctx.fillRect(p,photoY,w-2*p,photoH);}ctx.restore();
  y=photoY+photoH+30;const ctaY=limit-80;fit(ctx,body,p,y,w-2*p,Math.max(50,(call?ctaY-25:limit)-y),tall?44:37,24,400,darkInk,1.2);cta(ctx,call,p,ctaY,w-2*p,accent);
 }else{
  const fg=contrast(base,preferred)>=4.5?preferred:ink(base);ctx.fillStyle=base;ctx.fillRect(0,0,w,h);const g=ctx.createRadialGradient(w*.83,h*.28,0,w*.83,h*.28,w*.9);g.addColorStop(0,accent+'65');g.addColorStop(1,base+'00');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);await logo(ctx,brand,p,top,fg,'#ffffff');
  const photoY=top+130,photoH=Math.round(h*(tall?.37:.34));ctx.save();ctx.beginPath();ctx.roundRect(p,photoY,w-2*p,photoH,40);ctx.clip();if(im)cover(ctx,im,p,photoY,w-2*p,photoH,.4);else{ctx.fillStyle=accent;ctx.fillRect(p,photoY,w-2*p,photoH);}ctx.restore();
  const panelY=photoY+photoH-36,panelH=limit-panelY+20;rect(ctx,p+20,panelY,w-2*p-40,panelH,38,dark);let y=panelY+44;const x=p+66,ww=w-2*x;ctx.fillStyle=accent;ctx.fillRect(x,y,60,7);y+=25;y+=fit(ctx,tag.toUpperCase(),x,y,ww,36,26,19,700,contrast(accent,dark)>=4.5?accent:white)+13;const ctaY=limit-82;const end=call?ctaY-22:limit-12;y+=fit(ctx,title,x,y,ww,Math.max(80,(end-y)*.55),tall?92:73,34,800,white)+16;fit(ctx,body,x,y,ww,Math.max(42,end-y),tall?40:34,23,400,'#e0e4eb',1.18);cta(ctx,call,x,ctaY,ww,accent);
 }
 if(draft.slides.length>1){const fg=layout==='Editorial Pro'?darkInk:white;fit(ctx,`${index+1} / ${draft.slides.length}`,w-160,h-70,100,40,24,20,700,fg);}
}
