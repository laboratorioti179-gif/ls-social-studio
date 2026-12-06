// Arte final: uma única camada. Nunca desenhar brand.logo sobre a composição.
export const ART_TEMPLATE='Arte IA Completa';
export const REVIEW_VERSION='0.5.3';
export function artSignature(s,brand){return JSON.stringify([s.title||'',s.body||'',s.eyebrow||'',s.cta||'',s.visual_prompt||'',brand.name||'',brand.accent||'',brand.background||'',brand.foreground||'',Boolean(brand.logo)]);}
export function artReady(s,brand){return Boolean(s?.art_image&&s.art_signature===artSignature(s,brand)&&s.art_review?.approved===true&&s.art_review?.version===REVIEW_VERSION);}
function load(src){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(new Error('Não foi possível carregar a arte.'));im.src=src;});}
export async function drawFinished(ctx,w,h,s,brand){
 if(!s.art_image)throw new Error('Arte visual pendente.');
 const im=await load(s.art_image);const ratio=im.width/im.height,target=w/h;
 if(Math.abs(ratio/target-1)>.025)throw new Error('A imagem retornou com proporção incorreta. Regenere a arte.');
 const scale=Math.min(w/im.width,h/im.height),aw=im.width*scale,ah=im.height*scale;
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.fillStyle=/^#[0-9a-f]{6}$/i.test(brand.background||'')?brand.background:'#101318';ctx.fillRect(0,0,w,h);
 ctx.drawImage(im,(w-aw)/2,(h-ah)/2,aw,ah);
}
