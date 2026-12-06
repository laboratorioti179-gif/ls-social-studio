// Generated artwork includes typography. Preserve the actual uploaded brand logo as a separate layer.
export const ART_TEMPLATE='Arte IA Completa';
export function artSignature(s,brand){return JSON.stringify([s.title||'',s.body||'',s.eyebrow||'',s.cta||'',s.visual_prompt||'',brand.name||'',brand.accent||'',brand.background||'',brand.foreground||'',Boolean(brand.logo)]);}
export function artReady(s,brand){return Boolean(s?.art_image&&s.art_signature===artSignature(s,brand));}
function load(src){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(new Error('Não foi possível carregar a arte ou a logo.'));im.src=src;});}
export async function drawFinished(ctx,w,h,s,brand){
 if(!s.art_image)throw new Error('Arte visual pendente.');
 const im=await load(s.art_image);const ratio=im.width/im.height,target=w/h;
 // The image API is requested at the same aspect ratio; reject unexpected cropping of text.
 if(Math.abs(ratio/target-1)>.025)throw new Error('A imagem retornou com proporção incorreta. Regenere a arte.');
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,w,h);
 if(brand.logo){const l=await load(brand.logo);const maxW=190,maxH=100;const scale=Math.min(maxW/l.width,maxH/l.height);const lw=l.width*scale,lh=l.height*scale;
 const x=64,y=h>1500?h-220-lh:h-64-lh;ctx.drawImage(l,x,y,lw,lh);}
}
