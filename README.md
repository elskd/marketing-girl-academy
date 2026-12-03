# Marketing Girl Academy

Персональная образовательная платформа. Разрабатывается поэтапно.

## Текущая стадия
**Этап 1 — технический фундамент:** React/TypeScript/Vite, навигационный каркас, темы оформления, GitHub Pages Actions.

**Не реализовано:** авторизация, облачная синхронизация, приватная выдача учебного контента и прогресс. Эти функции не имитируются: их добавим после настройки Supabase.

## Технологии
React, TypeScript, Vite; GitHub Actions + GitHub Pages. Дальше — Supabase Auth, Database, private Storage.

## Разработка
```bash
npm install
npm run dev
npm run build
```

В репозитории нет закрытых учебных материалов, личных данных или секретов. GitHub Pages публикует только клиентскую оболочку.

## Публикация
Settings → Pages → Build and deployment → Source: **GitHub Actions**. Workflow в `.github/workflows/deploy.yml` собирает `dist` при изменениях `main`.

## Утверждённая основа
12 модулей, 72 урока, 12 Boss Battles, 21 навык, 10 рангов. Дизайн: Inter Tight + Manrope; #F4CEDD, редактируемая тема; много воздуха, без декоративных слоганов.
