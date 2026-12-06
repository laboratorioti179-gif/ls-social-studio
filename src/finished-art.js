// Generated artwork includes typography. Preserve the actual uploaded brand logo as a separate layer.
export const ART_TEMPLATE='Arte IA Completa';
export function artSignature(s,brand){return JSON.stringify([s.title||'',s.body||'',s.eyebrow||'',s.cta||'',s.visual_prompt||'',brand.name||'',brand.accent||'',brand.background||'',brand.foreground||'',Boolean(brand.logo)]);}
export function artReady(s,brand){return Boolean(s?.art_image&&s.art_signature===artSignature(s,brand));}
function load(src){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(new Error('Não foi possível carregar a arte ou a logo.'));im.src=src;});}
// The logo and the generated design occupy disjoint rectangles. No artwork pixels are cropped.
export function finishedGeometry(w,h,iw,ih,hasLogo){
 const tall=h>1500;
 const footer=hasLogo?(tall?260:118):0;
 const available=h-footer;
 const scale=Math.min(w/iw,available/ih);
 const aw=iw*scale,ah=ih*scale;
 return {x:(w-aw)/2,y:(available-ah)/2,aw,ah,available,footer,logoY:available+(tall?12:10),logoMaxH:tall?76:90};
}
export async function drawFinished(ctx,w,h,s,brand){
 if(!s.art_image)throw new Error('Arte visual pendente.');
 const im=await load(s.art_image);const ratio=im.width/im.height,target=w/h;
 if(Math.abs(ratio/target-1)>.025)throw new Error('A imagem retornou com proporção incorreta. Regenere a arte.');
 const g=finishedGeometry(w,h,im.width,im.height,Boolean(brand.logo));
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 if(!brand.logo){ctx.drawImage(im,g.x,g.y,g.aw,g.ah);return;}
 const bg=/^#[0-9a-f]{6}$/i.test(brand.background||'')?brand.background:'#101318';
 ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 // Frame with no clipping: blend the narrow side margins with colors from the artwork itself.
 ctx.save();ctx.beginPath();ctx.rect(0,0,w,g.available);ctx.clip();
 ctx.filter='blur(36px)';ctx.drawImage(im,-40,-40,w+80,g.available+80);ctx.restore();
 ctx.drawImage(im,g.x,g.y,g.aw,g.ah);
 const l=await load(brand.logo);const scale=Math.min(280/l.width,g.logoMaxH/l.height);const lw=l.width*scale,lh=l.height*scale;
 const lx=(w-lw)/2,ly=g.logoY+(g.logoMaxH-lh)/2;
 // Footer only: actual uploaded logo is never painted over generated content.
 ctx.drawImage(l,lx,ly,lw,lh);
}
