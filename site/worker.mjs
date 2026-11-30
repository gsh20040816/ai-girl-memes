const MIME_BY_EXT = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Serve /img/* directly from Cloudflare R2 with long-lived edge caching
    if (url.pathname.startsWith('/img/')) {
      const key = decodeURIComponent(url.pathname.slice(1));
      if (!key || key.includes('..')) {
        return new Response('Bad Request', { status: 400 });
      }

      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response('Method Not Allowed', { status: 405 });
      }

      const object = await env.MEDIA.get(key);
      if (!object) {
        return new Response('Not Found', { status: 404 });
      }

      const headers = new Headers();
      object.writeHttpMetadata(headers);
      if (!headers.has('content-type')) {
        const dot = key.lastIndexOf('.');
        const ext = dot >= 0 ? key.slice(dot).toLowerCase() : '';
        headers.set('content-type', MIME_BY_EXT[ext] || 'application/octet-stream');
      }
      headers.set('etag', object.httpEtag);
      headers.set('cache-control', 'public, max-age=31536000, immutable');

      return new Response(request.method === 'HEAD' ? null : object.body, {
        status: 200,
        headers,
      });
    }

    // Delegate all static site routes to Workers Static Assets
    return env.ASSETS.fetch(request);
  },
};
