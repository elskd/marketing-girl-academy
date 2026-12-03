import { useEffect, useState } from 'react';
import { modules } from './curriculum';

type Page = 'Главная' | 'Академия' | 'Библиотека знаний' | 'Словарь' | 'Игровая практика' | 'Мой прогресс' | 'Настройки';
type Theme = 'light' | 'dark';
type Settings = { theme: Theme; accent: string };
const pages: Page[] = ['Главная','Академия','Библиотека знаний','Словарь','Игровая практика','Мой прогресс','Настройки'];
const initial: Settings = { theme: 'light', accent: '#F4CEDD' };
const icon: Record<Page,string> = { 'Главная':'⌂','Академия':'▤','Библиотека знаний':'▦','Словарь':'Аа','Игровая практика':'◇','Мой прогресс':'▥','Настройки':'⚙' };
function loadSettings(): Settings {
  try {
    const raw = JSON.parse(localStorage.getItem('mga-display') || 'null');
    return { theme: raw?.theme === 'dark' ? 'dark' : 'light', accent: /^#[0-9a-f]{6}$/i.test(raw?.accent) ? raw.accent : initial.accent };
  } catch { return initial; }
}
export default function App() {
  const [page,setPage] = useState<Page>('Главная');
  const [settings,setSettings] = useState<Settings>(loadSettings);
  const [expanded,setExpanded] = useState<number | null>(1);
  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.style.setProperty('--accent', settings.accent);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', settings.theme === 'dark' ? '#121212':'#FFFFFF');
    localStorage.setItem('mga-display',JSON.stringify(settings));
  },[settings]);
  const changePage = (next: Page) => { setPage(next); window.scrollTo({top:0,behavior:'smooth'}); };
  return <div className="app">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">M</div><div><strong>MARKETING GIRL</strong><span>ACADEMY</span></div></div>
      <nav aria-label="Основная навигация">{pages.map(p=><button key={p} type="button" className={'nav-link '+(page===p?'selected':'')} onClick={()=>changePage(p)}><span className="nav-icon" aria-hidden="true">{icon[p]}</span><span>{p}</span></button>)}</nav>
      <div className="sidebar-foot">Версия 0.1 · Технический фундамент</div>
    </aside>
    <main className="main">
      <header className="topline"><span>MARKETING GIRL ACADEMY</span><span className="stage">Этап 01 / 08</span></header>
      {page==='Главная' && <><div className="page-heading"><span className="eyebrow">Обзор платформы</span><h1>Главная</h1><p>Основа приложения создана. Учебные функции подключаются поэтапно.</p></div>
        <div className="stats"><article><span>Модулей в программе</span><strong>12</strong></article><article><span>Основных уроков</span><strong>72</strong></article><article><span>Boss Battles</span><strong>12</strong></article><article><span>Начальный уровень</span><strong>NPC</strong></article></div>
        <section className="panel hero"><div><span className="eyebrow">Текущий этап разработки</span><h2>Технический фундамент</h2><p>Настраиваем интерфейс, публикацию, авторизацию и защищённое хранение. Прогресс обучения пока не начисляется.</p><button className="primary" type="button" onClick={()=>changePage('Академия')}>Посмотреть программу <span aria-hidden="true">→</span></button></div><div className="hero-number">01<span>/08</span></div></section>
        <div className="section-title"><h2>Состояние системы</h2></div><div className="status-list"><div><span className="status-dot ready"/><span>Навигационный каркас</span><b>Готов</b></div><div><span className="status-dot ready"/><span>Переключение тем</span><b>Готово</b></div><div><span className="status-dot pending"/><span>Облачная авторизация</span><b>Ожидает подключения</b></div><div><span className="status-dot pending"/><span>Учебные материалы</span><b>Не опубликованы</b></div></div>
      </>}
      {page==='Академия' && <><div className="page-heading"><span className="eyebrow">Учебная программа</span><h1>Академия</h1><p>12 модулей · 72 урока · 12 итоговых проверок. Материалы будут доступны после защищённой публикации.</p></div><div className="module-list">{modules.map(m=><section className="module" key={m.id}><button type="button" className="module-head" aria-expanded={expanded===m.id} onClick={()=>setExpanded(expanded===m.id?null:m.id)}><span className="module-no">{String(m.id).padStart(2,'0')}</span><span className="module-name"><strong>{m.title}</strong><small>6 уроков · 1 Boss Battle</small></span><span className="module-state">Готовится</span><span className="chevron" aria-hidden="true">{expanded===m.id?'−':'+'}</span></button>{expanded===m.id&&<div className="module-lessons">{m.lessons.map((t,i)=><div className="lesson" key={i}><span>{m.id}.{i+1}</span><span>{t}</span><small>Не опубликован</small></div>)}<div className="lesson boss"><span>★</span><span>Boss Battle</span><small>Не опубликован</small></div></div>}</section>)}</div></>}
      {['Библиотека знаний','Словарь','Игровая практика','Мой прогресс'].includes(page) && <><div className="page-heading"><span className="eyebrow">Раздел платформы</span><h1>{page}</h1></div><section className="panel empty"><div className="empty-number">{page==='Словарь'?'А–Я':page==='Мой прогресс'?'0 XP':'01'}</div><h2>Раздел ещё не подключён</h2><p>{page==='Библиотека знаний'?'Здесь будут изученные материалы, PDF, избранное и заметки.':page==='Словарь'?'Здесь появятся определения, примеры и карточки изучения терминов.':page==='Игровая практика'?'Здесь будут тесты, симуляторы, карточки и повторение.':'Здесь будут XP, ранги, навыки, достижения и история занятий.'}</p><p className="muted">Это не демонстрационные результаты: личные данные появятся после подключения авторизации и обучения.</p></section></>}
      {page==='Настройки' && <><div className="page-heading"><span className="eyebrow">Персонализация</span><h1>Настройки</h1><p>Настройки отображения сохраняются в этом браузере. Облачная синхронизация будет добавлена отдельно.</p></div><section className="panel settings"><h2>Оформление</h2><label>Тема приложения</label><div className="segment"><button type="button" className={settings.theme==='light'?'active':''} onClick={()=>setSettings(s=>({...s,theme:'light'}))}>Светлая</button><button type="button" className={settings.theme==='dark'?'active':''} onClick={()=>setSettings(s=>({...s,theme:'dark'}))}>Тёмная</button></div><label htmlFor="accent">Акцентный цвет</label><div className="swatches">{['#F4CEDD','#F7D8EC','#F2BBD2','#E2D6F5','#C8DDD4','#C9DDF5','#F2D8C2','#E6B8DF'].map(c=><button type="button" key={c} className={'swatch '+(settings.accent===c?'chosen':'')} style={{backgroundColor:c}} onClick={()=>setSettings(s=>({...s,accent:c}))} aria-label={'Цвет '+c} title={c}/>)}</div><div className="color-control"><input id="accent" type="color" value={settings.accent} onChange={e=>setSettings(s=>({...s,accent:e.target.value}))}/><code>{settings.accent.toUpperCase()}</code><button type="button" className="secondary" onClick={()=>setSettings(initial)}>Сбросить оформление</button></div></section><section className="panel"><h2>Аккаунт и данные</h2><p>Авторизация, резервное копирование, настройки обучения и культурный профиль появятся после подключения защищённого хранилища.</p></section></>}
      <footer className="main-foot">Marketing Girl Academy · Первая техническая версия</footer>
    </main>
    <nav className="mobile-nav" aria-label="Мобильная навигация">{([['Главная','Главная'],['Академия','Учёба'],['Игровая практика','Практика'],['Мой прогресс','Прогресс'],['Настройки','Ещё']] as [Page,string][]).map(([p,label])=><button type="button" key={p} className={page===p?'selected':''} onClick={()=>changePage(p)}><span className="mobile-icon" aria-hidden="true">{icon[p]}</span><span>{label}</span></button>)}</nav>
  </div>;
}
