// Страница одной игры: gomiapp.uz/g/<id> — ссылка из «Поделиться» в приложении.
//
//  * есть приложение (1.0.5 и новее) — телефон откроет игру сразу в нём, и
//    эта страница не понадобится (см. /.well-known/);
//  * нет приложения — здесь видно, что за игра, и можно записаться в браузере
//    (/app/?game=<id>) или скачать Gomi;
//  * Telegram и другие берут отсюда заголовок и текст превью.
//
// «?ru» — страница по-русски, без него по-узбекски; язык задаёт приложение.
// Данные отдаёт функция базы gomi_public_event (миграция 20261229000000).
// База не ответила — страница всё равно показывает кнопки, только без деталей.

const SUPABASE_URL = 'https://zzpsbseeswvquzruzibr.supabase.co';
// Открытый ключ — тот же, что внутри приложения и веб-версии. Не секрет.
const SUPABASE_KEY = 'sb_publishable_rQzWzd26V-yOj3rGRofwZA_6M3BJdWp';
const APP_STORE = 'https://apps.apple.com/uz/app/id6839177429';
const GOOGLE_PLAY = 'https://play.google.com/store/apps/details?id=uz.gomi.app';

const T = {
  uz: {
    activity: { cs16: 'CS 1.6', cs2: 'CS 2', iccup: 'iCCup', dota2: 'Dota 2', eaFc: 'PlayStation', tableTennis: 'Ping-pong', billiards: 'Bilyard' },
    format: { fiveVsFive: '5 ga 5', oneVsOne: '1 ga 1', twoVsTwo: '2 ga 2', tournament4: '4 kishilik turnir', tournament8: '8 kishilik turnir' },
    unit: { pc: 'soat · kompyuter', console: 'soat · pristavka', table: 'soat · stol' },
    months: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'],
    days: ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'],
    date: (day, d, m) => `${day}, ${d}-${m}`,
    sum: 'soʻm',
    left: (n) => `${n} ta joy qoldi`,
    full: 'Joylar toʻldi',
    cancelled: 'Bu oʻyin bekor qilingan',
    past: 'Bu oʻyin allaqachon boshlangan yoki oʻtib ketgan',
    missing: 'Bu oʻyin topilmadi',
    missingText: 'Balki u oʻchirilgandir. Boshqa oʻyinlarni koʻring.',
    generic: 'Klubdagi oʻyinga taklif',
    genericText: 'Oʻyin tafsilotlarini koʻring va Gomi orqali yoziling.',
    join: 'Brauzerda yozilish',
    see: 'Oʻyinni koʻrish',
    others: 'Boshqa oʻyinlar',
    openApp: 'Ilovada ochish',
    install: 'Gomi ilovasini yuklab olish',
    preview: 'Gomi orqali yoziling',
  },
  ru: {
    activity: { cs16: 'CS 1.6', cs2: 'CS 2', iccup: 'iCCup', dota2: 'Dota 2', eaFc: 'PlayStation', tableTennis: 'Пинг-понг', billiards: 'Бильярд' },
    format: { fiveVsFive: '5 на 5', oneVsOne: '1 на 1', twoVsTwo: '2 на 2', tournament4: 'Турнир на 4', tournament8: 'Турнир на 8' },
    unit: { pc: 'час за ПК', console: 'час за приставку', table: 'час за стол' },
    months: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
    days: ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'],
    date: (day, d, m) => `${day}, ${d} ${m}`,
    sum: 'сум',
    left: (n) => {
      const one = n % 10 === 1 && n % 100 !== 11;
      const few = n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14);
      return `Осталось ${n} ${one ? 'место' : few ? 'места' : 'мест'}`;
    },
    full: 'Мест уже нет',
    cancelled: 'Эта игра отменена',
    past: 'Эта игра уже началась или прошла',
    missing: 'Такой игры нет',
    missingText: 'Возможно, её удалили. Посмотрите другие игры.',
    generic: 'Приглашение на игру в клубе',
    genericText: 'Посмотрите детали игры и запишитесь в Gomi.',
    join: 'Записаться в браузере',
    see: 'Посмотреть игру',
    others: 'Другие игры',
    openApp: 'Открыть в приложении',
    install: 'Скачать приложение Gomi',
    preview: 'Записывайся в Gomi',
  },
};

const UNIT = { eaFc: 'console', tableTennis: 'table', billiards: 'table' };

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const money = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');

// undefined — база не ответила; null — такой игры нет.
async function loadEvent(id) {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/gomi_public_event`, {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_event_id: id }),
      signal: AbortSignal.timeout(4000),
    });
    return res.ok ? await res.json() : undefined;
  } catch {
    return undefined;
  }
}

// Что написать на странице и в превью.
function describe(event, lang) {
  const t = T[lang];
  if (event === undefined) return { title: t.generic, text: t.genericText, rows: [], state: 'open' };
  if (event === null) return { title: t.missing, text: t.missingText, rows: [], state: 'gone' };

  const start = new Date(event.starts_at);
  // Время клуба — Ташкент (UTC+5, без перевода часов).
  const local = new Date(start.getTime() + 5 * 3600 * 1000);
  const hhmm = local.toISOString().slice(11, 16);
  const when = `${t.date(t.days[local.getUTCDay()], local.getUTCDate(), t.months[local.getUTCMonth()])}, ${hhmm}`;
  const place = [event[`city_${lang}`] || event.city_ru, event[`address_${lang}`] || event.address_ru].join(', ');
  const free = Math.max(0, event.slots - event.taken);
  const seats = free > 0 ? t.left(free) : t.full;
  const state = event.cancelled ? 'cancelled' : start <= new Date() ? 'past' : free > 0 ? 'open' : 'full';
  return {
    title: `${t.activity[event.activity] ?? 'Gomi'} · ${t.format[event.format] ?? ''}`,
    text: state === 'cancelled' || state === 'past' ? t[state] : `${event.venue}. ${when}. ${seats}. ${t.preview}.`,
    notice: state === 'cancelled' || state === 'past' ? t[state] : null,
    rows: [
      ['📍', event.venue, place],
      ['🕘', when],
      ['💰', `${money(event.price)}\u00a0${t.sum}`, t.unit[UNIT[event.activity] ?? 'pc']],
      ...(state === 'open' || state === 'full' ? [['👥', seats]] : []),
    ],
    state,
  };
}

function page(id, lang, event, userAgent) {
  const t = T[lang];
  const d = describe(event, lang);
  const active = d.state === 'open' || d.state === 'full';
  const url = `https://gomiapp.uz/g/${id}`;
  const webApp = active ? `/app/?game=${id}` : '/app/';
  const android = /Android/i.test(userAgent);
  const ios = /iPhone|iPad|iPod/i.test(userAgent);

  const button = (href, label, primary) =>
    `<a class="btn${primary ? ' primary' : ''}" href="${esc(href)}">${esc(label)}</a>`;
  const buttons = [button(webApp, !active ? t.others : d.state === 'full' ? t.see : t.join, true)];
  if (android) {
    // Приложение стоит — откроет игру в нём, нет (или старое) — Google Play.
    buttons.push(active
      ? button(`intent://gomiapp.uz/g/${id}#Intent;scheme=https;package=uz.gomi.app;S.browser_fallback_url=${encodeURIComponent(GOOGLE_PLAY)};end`, t.openApp)
      : button(GOOGLE_PLAY, t.install));
  } else if (ios) {
    buttons.push(button(APP_STORE, t.install));
  } else {
    buttons.push(`<div class="stores">${button(APP_STORE, 'App Store')}${button(GOOGLE_PLAY, 'Google Play')}</div>`);
  }

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>${esc(d.title)} — Gomi</title>
<meta name="description" content="${esc(d.text)}">
<meta name="theme-color" content="#0f1115">
<meta name="apple-itunes-app" content="app-id=6839177429, app-argument=${url}">
<link rel="icon" href="/img/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Gomi">
<meta property="og:url" content="${url}${lang === 'ru' ? '?ru' : ''}">
<meta property="og:title" content="${esc(d.title)}">
<meta property="og:description" content="${esc(d.text)}">
<meta property="og:image" content="https://gomiapp.uz/img/og.png">
<meta name="twitter:card" content="summary_large_image">
<style>
* { box-sizing: border-box; }
body { margin: 0; min-height: 100vh; min-height: 100dvh; display: flex; flex-direction: column; align-items: center;
  justify-content: center; padding: 24px 16px; background: #0f1115; color: #e8e9ee;
  font: 16px/1.45 -apple-system, system-ui, Roboto, "Segoe UI", sans-serif; }
main { width: 100%; max-width: 420px; }
.top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
.logo { display: flex; align-items: center; gap: 10px; color: #a597ff; font-weight: 800; font-size: 20px; text-decoration: none; }
.logo img { width: 36px; height: 36px; border-radius: 10px; }
.lang { color: #9aa0ae; padding: 8px 0 8px 16px; }
.card { background: #171a21; border: 1px solid #2a2f3a; border-radius: 24px; padding: 24px; margin-bottom: 16px; }
h1 { margin: 0; font-size: 26px; line-height: 1.2; overflow-wrap: anywhere; }
.text { margin: 10px 0 0; color: #9aa0ae; }
.notice { margin: 14px 0 0; padding: 12px 14px; border-radius: 14px; background: #1f232c; font-weight: 600; }
ul { list-style: none; margin: 18px 0 0; padding: 0; display: grid; gap: 14px; }
li { display: flex; gap: 12px; }
li div { min-width: 0; overflow-wrap: anywhere; }
li b { font-weight: 600; }
li small { display: block; color: #9aa0ae; font-size: 14px; }
.btn { display: block; padding: 15px 16px; border-radius: 16px; background: #1f232c; border: 1px solid #2a2f3a; color: #e8e9ee;
  font-weight: 600; text-align: center; text-decoration: none; margin-top: 10px; }
.primary { background: #6a5cd6; border-color: #6a5cd6; color: #fff; }
.stores { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
</style>
</head>
<body>
<main>
<div class="top"><a class="logo" href="/"><img src="/img/icon.png" alt="">Gomi</a><a class="lang" href="${lang === 'ru' ? '?' : '?ru'}">${lang === 'ru' ? 'Oʻzbekcha' : 'Русский'}</a></div>
<div class="card">
<h1>${esc(d.title)}</h1>
${d.notice ? `<p class="notice">${esc(d.notice)}</p>` : ''}${d.rows.length ? `<ul>${d.rows.map(([icon, main, sub]) =>
    `<li><span aria-hidden="true">${icon}</span><div><b>${esc(main)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</div></li>`).join('')}</ul>` : `<p class="text">${esc(d.text)}</p>`}
</div>
${buttons.join('\n')}
</main>
</body>
</html>
`;
}

export async function onRequestGet({ request, params, next }) {
  const id = String(params.id).toLowerCase();
  // Не похоже на id игры — обычная страница «нет такой страницы».
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)) return next();
  const lang = new URL(request.url).searchParams.has('ru') ? 'ru' : 'uz';
  const event = await loadEvent(id);
  return new Response(page(id, lang, event, request.headers.get('User-Agent') ?? ''), {
    status: event === null ? 404 : 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      // Места меняются — страницу каждый раз собираем заново.
      'Cache-Control': 'no-store',
      'X-Frame-Options': 'SAMEORIGIN',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    },
  });
}
