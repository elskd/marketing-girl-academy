import {useEffect,useState} from 'react';
import {supabase} from './supabase';
export type Annotation={note:string;favorite:boolean};
export function useAnnotations(uid:string,courseId='marketing-girl'){
 const [items,setItems]=useState<Record<string,Annotation>>({}),[status,setStatus]=useState('Загрузка'),[ready,setReady]=useState(false);
 async function refresh(){const {data,error}=await supabase.from('academy_state').select('key,value').eq('user_id',uid).eq('course_id',courseId).like('key','annotation:%');if(error){setStatus('Ошибка загрузки');return;}const next:Record<string,Annotation>={};for(const r of data||[]){next[r.key.slice(11)]={note:typeof r.value?.note==='string'?r.value.note:'',favorite:r.value?.favorite===true};}setItems(next);setReady(true);setStatus('Синхронизировано');}
 useEffect(()=>{void refresh()},[uid,courseId]);
 async function save(id:string,value:Annotation){setStatus('Сохранение…');const {error}=await supabase.from('academy_state').upsert({user_id:uid,course_id:courseId,key:'annotation:'+id,value,updated_at:new Date().toISOString()},{onConflict:'user_id,course_id,key'});if(error){setStatus('Ошибка сохранения');return false;}setItems(old=>({...old,[id]:value}));setStatus('Синхронизировано');return true;}
 return {items,status,ready,save,refresh};
}
export function NoteEditor({value,onSave}:{value:Annotation;onSave:(v:Annotation)=>Promise<boolean>}){const [note,setNote]=useState(value.note),[favorite,setFavorite]=useState(value.favorite),[busy,setBusy]=useState(false),[message,setMessage]=useState('');return <section className="panel note-editor"><h2>Личные материалы</h2><label><input type="checkbox" checked={favorite} onChange={e=>setFavorite(e.target.checked)}/> В избранное</label><label>Заметка<textarea value={note} onChange={e=>setNote(e.target.value)} rows={5} placeholder="Твои мысли и идеи"/></label><button className="secondary" disabled={busy} onClick={async()=>{setBusy(true);setMessage(await onSave({note,favorite})?'Сохранено':'Не удалось сохранить. Повтори попытку.');setBusy(false)}}>Сохранить</button><p role="status">{message}</p></section>}
