import {useEffect,useState} from 'react';
import {supabase} from './supabase';
export const ranks=[['NPC',0],['Curious Bitch',150],['Marketing Intern',450],['Sales Girl',900],['Strategist',1500],['Growth Hacker',2200],['Brand Brain',3100],['Marketing Weapon',4200],['Marketing Menace',5400],['Marketing Girl',6600]] as const;
export type Progress={lesson_id:string;step:number;completed:boolean;updated_at:string};
export function useLearning(userId:string,courseId='marketing-girl',courseRanks:readonly (readonly [string,number])[]=ranks){
 const [rows,setRows]=useState<Progress[]>([]),[xp,setXp]=useState(0),[status,setStatus]=useState('Загрузка');
 async function refresh(){const [p,x]=await Promise.all([supabase.from('lesson_progress').select('lesson_id,step,completed,updated_at').eq('user_id',userId).eq('course_id',courseId),supabase.from('xp_events').select('xp').eq('user_id',userId).eq('course_id',courseId)]);if(p.error||x.error){setStatus('Ошибка синхронизации');return;}setRows(p.data||[]);setXp((x.data||[]).reduce((s,r)=>s+r.xp,0));setStatus('Синхронизировано');}
 useEffect(()=>{void refresh();const reload=()=>void refresh();window.addEventListener('focus',reload);window.addEventListener('online',reload);return()=>{window.removeEventListener('focus',reload);window.removeEventListener('online',reload)}},[userId,courseId]);
 const rank=courseRanks.filter(r=>r[1]<=xp).at(-1)||courseRanks[0]||['—',0] as const;const next=courseRanks.find(r=>r[1]>xp);
 return {rows,xp,status,rank,next,refresh,completed:rows.filter(r=>r.completed).length};
}
