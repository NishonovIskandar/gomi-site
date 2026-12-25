// Cloudflare Pages отдаёт файлы только целиком, а Safari (iPhone, Mac) просит
// видео частями (заголовок Range) и без ответа 206 его не играет. Эта функция
// отвечает частями на /video/* и /club/video/*. GitHub Pages её не использует.
export async function onRequest({ request, env }) {
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') ?? '');
  // Условные заголовки не передаём: на запрос части нужен сам файл, а не 304.
  const asset = await env.ASSETS.fetch(
    range ? new Request(request.url, { method: 'GET' }) : request,
  );
  const headers = new Headers(asset.headers);
  if (asset.status === 200) headers.set('Accept-Ranges', 'bytes');
  if (!range || asset.status !== 200 || request.method !== 'GET' || (!range[1] && !range[2])) {
    return new Response(request.method === 'HEAD' ? null : asset.body, { status: asset.status, headers });
  }

  const file = await asset.arrayBuffer();
  const size = file.byteLength;
  // «bytes=-500» — последние 500 байт; «bytes=100-» — от сотого до конца.
  const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
  const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  if (start >= size || start > end) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  }
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  headers.set('Content-Length', String(end - start + 1));
  return new Response(file.slice(start, end + 1), { status: 206, headers });
}
