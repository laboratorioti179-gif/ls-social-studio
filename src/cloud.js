import {createClient} from '@supabase/supabase-js';
const url=import.meta.env.VITE_SUPABASE_URL;
const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;
export const supabase=url&&key?createClient(url,key):null;
export async function loadWorkspace(uid){
 const [b,c]=await Promise.all([supabase.from('brands').select('*').eq('user_id',uid).maybeSingle(),supabase.from('contents').select('*').eq('user_id',uid).order('created_at',{ascending:false})]);
 if(b.error||c.error)throw b.error||c.error;
 return {brand:b.data?{name:b.data.name,background:b.data.background,foreground:b.data.foreground,accent:b.data.accent,logo:b.data.logo||''}:null,drafts:c.data.map(r=>({id:r.id,type:r.type,name:r.name,template:r.template,slides:r.slides,caption:r.caption||'',prompt:r.prompt||'',date:r.planned_date||'',time:r.planned_time?.slice(0,5)||'09:00',status:r.status}))};
}
export async function saveWorkspace(uid,brand,drafts,known){
 const b=await supabase.from('brands').upsert({user_id:uid,...brand},{onConflict:'user_id'});if(b.error)throw b.error;
 const rows=drafts.map(d=>({id:d.id,user_id:uid,type:d.type,name:d.name,template:d.template,slides:d.slides,caption:d.caption,prompt:d.prompt||null,planned_date:d.date||null,planned_time:d.time||null,status:d.status}));
 if(rows.length){const r=await supabase.from('contents').upsert(rows,{onConflict:'id'});if(r.error)throw r.error;}
 const removed=known.filter(id=>!drafts.some(d=>d.id===id));if(removed.length){const r=await supabase.from('contents').delete().eq('user_id',uid).in('id',removed);if(r.error)throw r.error;}
}
export async function generateContent(body){
 const {data,error}=await supabase.functions.invoke('gerar-conteudo',{body});
 if(error){let message=error.message;try{const d=await error.context.json();message=d.error||d.message||message;}catch{}throw new Error(message);}
 if(!data||typeof data.name!=='string'||!Array.isArray(data.slides)||!data.slides.length)throw new Error('Resposta inválida da IA.');return data;
}

export async function generateImage(body){
 const {data,error}=await supabase.functions.invoke('gerar-imagem',{body});
 if(error){let msg=error.message;const status=error.context?.status;try{const d=await error.context.json();msg=d.error||msg;}catch{}throw new Error((status?`HTTP ${status}: `:'')+msg);}
 if(typeof data?.image!=='string'||!/^data:image\/(jpeg|png|webp);base64,/.test(data.image))throw new Error('Resposta de imagem inválida.');
 if(body.mode==='finished'&&data.mode!=='finished')throw new Error('A função gerar-imagem ainda não foi atualizada para a versão 0.5.');return data.image;
}

// Separate review request: generation and inspection have independent timeouts.
export async function reviewImage(body){
 const {data,error}=await supabase.functions.invoke('gerar-imagem',{body:{...body,mode:'review'}});
 if(error){let msg=error.message;try{const d=await error.context.json();msg=d.error||msg;}catch{}throw new Error('Revisão visual: '+msg);}
 if(data?.mode!=='review'||typeof data.approved!=='boolean'||!Array.isArray(data.issues)||data.issues.some(x=>typeof x!=='string'))throw new Error('Atualize gerar-imagem para a versão 0.5.3. Resposta da revisão inválida.');
 return {approved:data.approved&&data.issues.length===0,issues:data.issues};
}
