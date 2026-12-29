// Единая ссылка на приложение: gomiapp.uz/get
//  * iPhone и iPad — App Store;
//  * Android — Google Play;
//  * компьютер — главная страница, там кнопки обоих магазинов.
// Её отправляет «Поделиться» в приложении. Тем же правилом страница игры
// (g/[id].js) отправляет в магазин телефон, на котором нет Gomi.

export const APP_STORE = 'https://apps.apple.com/uz/app/id6839177429';
export const GOOGLE_PLAY = 'https://play.google.com/store/apps/details?id=uz.gomi.app';

// Роботы, которые собирают превью ссылки (Telegram, WhatsApp, Facebook…) или
// страницы для поиска: их в магазин не отправляем, иначе пропадёт превью игры.
const ROBOT = /bot|crawl|spider|preview|facebookexternalhit|facebookcatalog|vkshare|^whatsapp|^viber/i;

/// Магазин для этого телефона; null — компьютер или робот.
export function storeFor(userAgent) {
  if (ROBOT.test(userAgent)) return null;
  if (/iPhone|iPad|iPod/i.test(userAgent)) return APP_STORE;
  if (/Android/i.test(userAgent)) return GOOGLE_PLAY;
  return null;
}

/// Переход без кэша: ответ зависит от телефона.
export const redirect = (location) =>
  new Response(null, { status: 302, headers: { Location: location, 'Cache-Control': 'no-store', Vary: 'User-Agent' } });

export const onRequestGet = ({ request }) =>
  redirect(storeFor(request.headers.get('User-Agent') ?? '') ?? 'https://gomiapp.uz/');
