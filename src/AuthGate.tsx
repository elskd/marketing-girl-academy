import {useEffect,useState} from 'react';
import type {FormEvent,ReactNode} from 'react';
import type {Session} from '@supabase/supabase-js';
import {supabase} from './supabase';
export default function AuthGate({children}:{children:(session:Session)=>ReactNode}){
 const [session,setSession]=useState<Session|null>(null),[ready,setReady]=useState(false),[mode,setMode]=useState<'login'|'signup'|'reset'|'recover'>('login'),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>{const {data:{subscription}}=supabase.auth.onAuthStateChange((event,s)=>{setSession(s);setReady(true);if(event==='PASSWORD_RECOVERY')setMode('recover');});return ()=>subscription.unsubscribe();},[]);
 async function submit(e:FormEvent){e.preventDefault();setBusy(true);setMessage('');try{
 const redirectTo=location.origin+import.meta.env.BASE_URL;
 const result=mode==='signup'?await supabase.auth.signUp({email,password,options:{emailRedirectTo:redirectTo}}):mode==='reset'?await supabase.auth.resetPasswordForEmail(email,{redirectTo}):mode==='recover'?await supabase.auth.updateUser({password}):await supabase.auth.signInWithPassword({email,password});
 if(result.error)throw result.error;
 if(mode==='signup')setMessage('Проверь почту для подтверждения регистрации.');
 if(mode==='reset')setMessage('Проверь почту для восстановления пароля.');
 if(mode==='recover'){setMode('login');setPassword('');}
 }catch(e){setMessage(e instanceof Error?e.message:'Не удалось выполнить запрос. Попробуй снова.');}finally{setBusy(false);}}
 if(!ready)return <div className="auth-shell">Загрузка…</div>;
 if(session&&mode!=='recover')return <>{children(session)}</>;
 return <div className="auth-shell"><section className="panel auth-panel"><div className="brand"><div className="brand-mark">M</div><div><strong>MARKETING GIRL</strong><span>ACADEMY</span></div></div><h1>{mode==='login'?'Вход':mode==='signup'?'Регистрация':mode==='reset'?'Восстановление пароля':'Новый пароль'}</h1><form onSubmit={submit}>{mode!=='recover'&&<label>Электронная почта<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>}{mode!=='reset'&&<label>Пароль<input type="password" autoComplete={mode==='login'?'current-password':'new-password'} minLength={6} required value={password} onChange={e=>setPassword(e.target.value)}/></label>}<button className="primary" disabled={busy}>{busy?'Подожди…':mode==='login'?'Войти':mode==='signup'?'Создать аккаунт':mode==='reset'?'Отправить ссылку':'Сохранить пароль'}</button></form>{message&&<p role="status">{message}</p>}{mode==='login'?<div className="auth-links"><button onClick={()=>{setMode('signup');setMessage('')}}>Создать аккаунт</button><button onClick={()=>{setMode('reset');setMessage('')}}>Забыли пароль?</button></div>:mode!=='recover'&&<button className="secondary" onClick={()=>{setMode('login');setMessage('')}}>Вернуться ко входу</button>}</section></div>;
}
