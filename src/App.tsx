import { useEffect, useState } from 'react';
import {useOverview,GlobalLibrary} from './Overview';
import AuthGate from './AuthGate';
import {supabase} from './supabase';
import type {Session} from '@supabase/supabase-js';
import {useLearning} from './learning';
import LessonView,{fetchLesson} from './LessonView';
import type {Lesson} from './LessonView';
import {useAnnotations,NoteEditor} from './annotations';
import Review from './Review';
import Practice from './Practice';
import Glossary from './Glossary';
import {courses,lessonCount} from './courses';


type Page = 'Ещё' | 'Главная' | 'Академия' | 'Библиотека знаний' | 'Словарь' | 'Игровая практика' | 'Мой прогресс' | 'Настройки';
type Theme = 'light' | 'dark';
type Settings = { theme: Theme; accent: string };
const pages: Page[] = ['Главная','Академия','Библиотека знаний','Словарь','Игровая практика','Мой прогресс','Настройки'];
const initial: Settings = { theme: 'light', accent: '#F4CEDD' };
const paths: Record<Page,string> = {'Ещё':'M5 12h.01 M12 12h.01 M19 12h.01','Главная':'M3 10l9-7 9 7v10H3z M9 20v-7h6v7','Академия':'M3 5h7l2 2 2-2h7v15h-7l-2 2-2-2H3z M12 7v15','Библиотека знаний':'M4 4h4v16H4z M10 4h4v16h-4z M16 5l4-1 4 15-4 1z','Словарь':'M4 19l6-14 6 14 M6 14h8 M17 12h5v7h-5z','Игровая практика':'M7 8h10a4 4 0 0 1 4 4l1 5a2 2 0 0 1-3 2l-4-3H9l-4 3a2 2 0 0 1-3-2l1-5a4 4 0 0 1 4-4z M7 11v5 M4.5 13.5h5 M17 12h.01 M19 15h.01','Мой прогресс':'M4 20V12h4v8 M10 20V7h4v13 M16 20V3h4v17','Настройки':'M12 3v3 M12 18v3 M3 12h3 M18 12h3 M5.6 5.6l2 2 M16.4 16.4l2 2 M5.6 18.4l2-2 M16.4 7.6l2-2 M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'};
function NavIcon({page}:{page:Page}) {return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={paths[page]}/></svg>;}
function loadSettings(): Settings {
  try {
    const raw = JSON.parse(localStorage.getItem('mga-display') || 'null');
    return { theme: raw?.theme === 'dark' ? 'dark' : 'light', accent: /^#[0-9a-f]{6}$/i.test(raw?.accent) ? raw.accent : initial.accent };
  } catch { return initial; }
}
export default function App(){return <AuthGate>{session=><Academy key={session.user.id} session={session}/>}</AuthGate>}
function Academy({session}:{session:Session}) {
  const [courseId,setCourseId]=useState<string|null>(null);
  const selected=courses.find(c=>c.id===courseId)||courses[0];
  const scope=selected.id;
  const modules=selected.modules;
  const ranks=selected.ranks;
  const overview=useOverview(session.user.id);
  const learning=useLearning(session.user.id,scope,ranks);
  const annotations=useAnnotations(session.user.id,scope);
  const [libraryFilter,setLibraryFilter]=useState<'all'|'favorite'|'notes'>('all');
  const [librarySearch,setLibrarySearch]=useState('');
  const [activeLesson,setActiveLesson]=useState<Lesson|null>(null);
  const [published,setPublished]=useState<string[]>([]);
  const [lessonError,setLessonError]=useState('');
  useEffect(()=>{void supabase.storage.from('academy-materials').list(session.user.id+(scope==='marketing-girl'?'':'/courses/'+scope)+'/lessons',{limit:100}).then(({data})=>setPublished((data||[]).filter(f=>f.name.endsWith('.json')).map(f=>f.name.slice(0,-5))))},[session.user.id,scope]);
  async function openLesson(id:string){setLessonError('');try{setActiveLesson(await fetchLesson(session.user.id,id,scope));window.scrollTo(0,0)}catch{setLessonError('Не удалось открыть урок. Попробуй снова.')}}
  const [page,setPage] = useState<Page>('Главная');
  const catalog=courseId===null;
  const preparing=!catalog&&selected.status==='preparing';
  const visiblePages:Page[]=catalog?['Главная','Библиотека знаний','Настройки']:preparing?['Главная','Настройки']:pages;
  function selectCourse(id:string|null){if(id===null)void overview.refresh();setCourseId(id);setActiveLesson(null);setPage('Главная');window.scrollTo(0,0);}
  const [settings,setSettings] = useState<Settings>(loadSettings);
  const [sync,setSync]=useState('Загрузка настроек');
  const [loaded,setLoaded]=useState(false);
  useEffect(()=>{let active=true;async function read(){const {data,error}=await supabase.from('academy_state').select('value').eq('user_id',session.user.id).eq('course_id','marketing-girl').eq('key','display').maybeSingle();if(!active)return;if(error){setSync('Ошибка загрузки');return;}if(data?.value){const v=data.value;setSettings({theme:v.theme==='dark'?'dark':'light',accent:/^#[0-9a-f]{6}$/i.test(v.accent)?v.accent:initial.accent});}setLoaded(true);}void read();return ()=>{active=false};},[session.user.id]);
  useEffect(()=>{if(!loaded)return;let active=true;async function save(){setSync('Сохранение…');const {error}=await supabase.from('academy_state').upsert({user_id:session.user.id,course_id:'marketing-girl',key:'display',value:settings,updated_at:new Date().toISOString()},{onConflict:'user_id,course_id,key'});if(active)setSync(error?'Не сохранено — проверь интернет':'Синхронизировано');}const timer=window.setTimeout(save,400);window.addEventListener('online',save);return ()=>{active=false;clearTimeout(timer);window.removeEventListener('online',save)};},[settings,loaded,session.user.id]);
  const [expanded,setExpanded] = useState<number | null>(1);
  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.style.setProperty('--accent', settings.accent);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', settings.theme === 'dark' ? '#121212':'#FFFFFF');
    localStorage.setItem('mga-display',JSON.stringify(settings));
  },[settings]);
  const changePage = (next: Page) => { setActiveLesson(null); setPage(next); window.scrollTo({top:0,behavior:'smooth'}); };
  return <div className="app">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">M</div><div><strong>{catalog?'ACADEMY':preparing?'WEB DESIGN QUEEN':'MARKETING GIRL'}</strong><span>{catalog?'Мои курсы':'ACADEMY'}</span></div></div>
      <nav aria-label="Основная навигация">{!catalog&&<button className="nav-link" onClick={()=>selectCourse(null)}>← Все курсы</button>}{visiblePages.map(p=><button key={p} type="button" className={'nav-link '+(page===p?'selected':'')} onClick={()=>changePage(p)}><span className="nav-icon" aria-hidden="true">{<NavIcon page={p}/>}</span><span>{p}</span></button>)}</nav>
      <div className="sidebar-foot">Версия 0.7 · Технический фундамент</div>
    </aside>
    <main className="main">
      <header className="topline"><span>{catalog?'Academy':preparing?'Web Design Queen':'Marketing Girl'}</span><span className="stage">Версия 0.7</span></header>
      {!catalog&&<button className="secondary course-back" onClick={()=>selectCourse(null)}>← Все курсы</button>}
      {catalog&&page==='Главная'&&<><div className="page-heading"><h1>Мои курсы</h1></div><div className="stats"><article><span>Пройдено уроков</span><strong>{overview.status==='Синхронизировано'?overview.total:'—'}</strong></article><article><span>Курсов в каталоге</span><strong>{courses.length}</strong></article><article><span>Завершено курсов</span><strong>{overview.status==='Синхронизировано'?overview.finished:'—'}</strong></article></div><div className="course-catalog">{courses.map((c,i)=>{const total=lessonCount(c),completed=overview.count(c.id);return <section className="panel course-card" key={c.id}><span className="eyebrow">ACADEMY {String(i+1).padStart(2,'0')}</span><h2>{c.title}</h2><p>{c.description}</p><progress max={total||1} value={completed}/><div className="course-meta"><span>{total?completed+' из '+total+' уроков':'Программа готовится'}</span><span>{completed?'В процессе':'Не начато'}</span></div><button className="primary" onClick={()=>selectCourse(c.id)}>{c.status==='preparing'?'Открыть курс':completed?'Продолжить обучение':'Начать обучение'} →</button></section>})}</div></>}
      {preparing&&page==='Главная'&&<><div className="page-heading"><h1>Web Design Queen</h1><p>Стратегический веб-дизайн, UX и конверсия</p></div><section className="panel"><h2>Учебная программа готовится</h2><p>Материалы и ранги будут добавлены после утверждения программы.</p></section></>}
      {!catalog&&!preparing&&page==='Главная' && <><div className="page-heading"><h1>Главная</h1><p>Твой учебный прогресс</p></div>
        <div className="stats"><article><span>Пройдено уроков</span><strong>{learning.completed} / {lessonCount(selected)}</strong></article><article><span>Накоплено XP</span><strong>{learning.xp}</strong></article><article><span>Boss Battles</span><strong>{modules.length}</strong></article><article><span>Текущий ранг</span><strong>{learning.rank[0]}</strong></article></div>
        <section className="panel hero"><div><h2>Учебная программа</h2><p>Материалы готовятся к публикации.</p><button className="primary" type="button" onClick={()=>changePage('Академия')}>Посмотреть программу <span aria-hidden="true">→</span></button></div></section>
        <div className="section-title"><h2>Состояние системы</h2></div><div className="status-list"><div><span className="status-dot ready"/><span>Навигационный каркас</span><b>Готов</b></div><div><span className="status-dot ready"/><span>Переключение тем</span><b>Готово</b></div><div><span className="status-dot ready"/><span>Облачная авторизация</span><b>Подключена</b></div><div><span className="status-dot pending"/><span>Учебные материалы</span><b>Не опубликованы</b></div></div>
      </>}
      {page==='Академия' && activeLesson && <><LessonView key={activeLesson.id} uid={session.user.id} courseId={scope} lesson={activeLesson} start={learning.rows.find(r=>r.lesson_id===activeLesson.id)?.step||0} done={!!learning.rows.find(r=>r.lesson_id===activeLesson.id)?.completed} onBack={()=>setActiveLesson(null)} onSaved={()=>void learning.refresh()}/>{annotations.ready&&<NoteEditor key={activeLesson.id} value={annotations.items[activeLesson.id]||{note:'',favorite:false}} onSave={v=>annotations.save(activeLesson.id,v)}/>}</>}
      {page==='Академия' && !activeLesson && <><div className="page-heading"><span className="eyebrow">Учебная программа</span><h1>Академия</h1><p>{modules.length} модулей · {lessonCount(selected)} уроков · {modules.length} итоговых проверок. Материалы будут доступны после защищённой публикации.</p></div>{lessonError&&<p role="alert">{lessonError}</p>}<div className="module-list">{modules.map(m=><section className="module" key={m.id}><button type="button" className="module-head" aria-expanded={expanded===m.id} onClick={()=>setExpanded(expanded===m.id?null:m.id)}><span className="module-no">{String(m.id).padStart(2,'0')}</span><span className="module-name"><strong>{m.title}</strong><small>{m.lessons.length} уроков · 1 Boss Battle</small></span><span className="module-state">Готовится</span><span className="chevron" aria-hidden="true">{expanded===m.id?'−':'+'}</span></button>{expanded===m.id&&<div className="module-lessons">{m.lessons.map((t,i)=><div className="lesson" key={i}><span>{m.id}.{i+1}</span><span>{published.includes(m.id+"."+(i+1))?<button className="lesson-open" onClick={()=>void openLesson(m.id+"."+(i+1))}>{t}</button>:t}</span><small>{learning.rows.find(r=>r.lesson_id===m.id+"."+(i+1))?.completed?"Пройден":published.includes(m.id+"."+(i+1))?"Доступен":"Не опубликован"}</small></div>)}<div className="lesson boss"><span>★</span><span>Boss Battle</span><small>Не опубликован</small></div></div>}</section>)}</div></>}
      {page==='Словарь' && <Glossary uid={session.user.id} courseId={scope} progress={learning.rows} onLesson={id=>{setPage('Академия');setExpanded(Number(id.split('.')[0]));if(published.includes(id))void openLesson(id)}}/>}
      {page==='Игровая практика' && <><Practice uid={session.user.id} courseId={scope} completed={learning.rows.filter(r=>r.completed).map(r=>r.lesson_id)} onSaved={()=>void learning.refresh()} onGlossary={()=>changePage('Словарь')}/><Review uid={session.user.id} courseId={scope} progress={learning.rows} onSaved={()=>void learning.refresh()}/></>}
      {catalog&&page==='Библиотека знаний'&&<GlobalLibrary data={overview} onOpen={async(course,id)=>{selectCourse(course);setPage('Академия');try{setActiveLesson(await fetchLesson(session.user.id,id,course))}catch{setLessonError('Не удалось открыть урок.')}}}/>}
      {!catalog&&page==='Библиотека знаний' && <><div className="page-heading"><h1>Библиотека знаний</h1><p>{annotations.status}</p></div><div className="library-controls"><input aria-label="Поиск материалов" placeholder="Поиск материалов" value={librarySearch} onChange={e=>setLibrarySearch(e.target.value)}/><div className="segment">{([['all','Все'],['favorite','Избранное'],['notes','Заметки']] as const).map(([v,t])=><button key={v} className={libraryFilter===v?'active':''} onClick={()=>setLibraryFilter(v)}>{t}</button>)}</div></div>{(()=>{const entries=modules.flatMap(m=>m.lessons.map((title,i)=>({id:m.id+'.'+(i+1),title}))).filter(({id,title})=>{const a=annotations.items[id];return (learning.rows.some(r=>r.lesson_id===id&&r.completed)||a?.favorite||a?.note)&& (libraryFilter==='all'||(libraryFilter==='favorite'?a?.favorite:!!a?.note))&&(title+' '+(a?.note||'')).toLowerCase().includes(librarySearch.toLowerCase())});return entries.length?entries.map(({id,title})=><section className="panel" key={id}><h2>{title}</h2>{annotations.items[id]?.note&&<p className="lesson-text">{annotations.items[id].note}</p>}{published.includes(id)&&<button className="secondary" onClick={()=>{setPage('Академия');void openLesson(id)}}>Открыть урок</button>}{annotations.ready&&<NoteEditor value={annotations.items[id]||{note:'',favorite:false}} onSave={v=>annotations.save(id,v)}/>}</section>):<section className="panel"><p>Здесь появятся подходящие материалы после обучения или сохранения заметок.</p></section>})()}</>}
      {page==='Мой прогресс' && <><div className="page-heading"><h1>Мой прогресс</h1><p>{learning.status}</p></div><section className="panel rank-panel"><span className="eyebrow">Текущий ранг</span><h2>{learning.rank[0]}</h2><strong>{learning.xp} XP</strong><progress max={learning.next?.[1]||ranks[ranks.length-1]?.[1]||1} value={Math.min(learning.xp,ranks[ranks.length-1]?.[1]||1)}/><p>{learning.next? 'До '+learning.next[0]+': '+(learning.next[1]-learning.xp)+' XP':'Максимальный ранг'}</p></section><section className="panel"><h2>Все ранги</h2><div className="rank-grid">{ranks.map(([name,threshold],i)=><article key={name} className={'rank-card '+(name===learning.rank[0]?'current':'')}><small>{String(i+1).padStart(2,'0')} · {threshold} XP</small><strong>{name}</strong><small>{learning.xp>=threshold?'Получен':'Не открыт'}</small></article>)}</div></section></>}
      {page==='Ещё' && <><div className="page-heading"><h1>Ещё</h1></div><section className="panel more-menu">{(['Библиотека знаний','Словарь','Настройки'] as Page[]).map(p=><button key={p} className="more-link" onClick={()=>changePage(p)}><NavIcon page={p}/><span>{p}</span><span aria-hidden="true">›</span></button>)}</section></>}
      {page==='Настройки' && <><div className="page-heading"><span className="eyebrow">Персонализация</span><h1>Настройки</h1><p>Настройки оформления сохраняются в аккаунте.</p></div><section className="panel settings"><h2>Оформление</h2><label>Тема приложения</label><div className="segment"><button type="button" className={settings.theme==='light'?'active':''} onClick={()=>setSettings(s=>({...s,theme:'light'}))}>Светлая</button><button type="button" className={settings.theme==='dark'?'active':''} onClick={()=>setSettings(s=>({...s,theme:'dark'}))}>Тёмная</button></div><label htmlFor="accent">Акцентный цвет</label><div className="swatches">{['#F4CEDD','#F7D8EC','#F2BBD2','#E2D6F5','#C8DDD4','#C9DDF5','#F2D8C2','#E6B8DF'].map(c=><button type="button" key={c} className={'swatch '+(settings.accent===c?'chosen':'')} style={{backgroundColor:c}} onClick={()=>setSettings(s=>({...s,accent:c}))} aria-label={'Цвет '+c} title={c}/>)}</div><div className="color-control"><input id="accent" type="color" value={settings.accent} onChange={e=>setSettings(s=>({...s,accent:e.target.value}))}/><code>{settings.accent.toUpperCase()}</code><button type="button" className="secondary" onClick={()=>setSettings(initial)}>Сбросить оформление</button></div></section><section className="panel"><h2>Аккаунт и данные</h2><p>{session.user.email} · {sync}</p><button className="secondary" onClick={()=>void supabase.auth.signOut()}>Выйти из аккаунта</button></section></>}
      <footer className="main-foot">Marketing Girl Academy · Версия 0.7</footer>
    </main>
    <nav className="mobile-nav" aria-label="Мобильная навигация">{((catalog?[['Главная','Курсы'],['Библиотека знаний','Библиотека'],['Настройки','Настройки']]:preparing?[['Главная','Курс'],['Настройки','Настройки']]:[['Главная','Главная'],['Академия','Учёба'],['Игровая практика','Практика'],['Мой прогресс','Прогресс'],['Ещё','Ещё']]) as [Page,string][]).map(([p,label])=><button type="button" key={p} className={page===p||(p==='Ещё'&&['Библиотека знаний','Словарь','Настройки'].includes(page))?'selected':''} onClick={()=>changePage(p)}><span className="mobile-icon" aria-hidden="true">{<NavIcon page={p}/>}</span><span>{label}</span></button>)}</nav>
  </div>;
}
