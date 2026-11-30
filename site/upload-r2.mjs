import fs from 'node:fs/promises';
import path from 'node:path';

const SITE_DIR = path.resolve(import.meta.dirname);
const REPO_DIR = path.resolve(SITE_DIR, '..');
const IMG_DIR = path.join(SITE_DIR, 'dist', 'img');

async function loadEnvFile(filePath) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    for (const line of raw.split('\n')) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.+)\s*$/);
      if (m && !process.env[m[1]]) {
        process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
      }
    }
  } catch {
    // ignore if file does not exist (e.g. CI env vars already set)
  }
}

const MIME = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

async function listExistingObjects(accountId, bucket, token) {
  const existing = new Map();
  let cursor = '';

  while (true) {
    const params = new URLSearchParams({ prefix: 'img/', per_page: '1000' });
    if (cursor) params.set('cursor', cursor);

    const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/r2/buckets/${bucket}/objects?${params}`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      throw new Error(`Failed to list R2 objects: ${res.status} ${await res.text()}`);
    }
    const data = await res.json();
    const items = Array.isArray(data.result) ? data.result : data.result?.objects || [];
    for (const obj of items) {
      if (obj.key) existing.set(obj.key, Number(obj.size));
    }

    const nextCursor = data.result_info?.cursor || '';
    if (!data.result_info?.is_truncated || !nextCursor) break;
    cursor = nextCursor;
  }

  return existing;
}

async function main() {
  await loadEnvFile(path.join(REPO_DIR, '.env.cloudflare'));

  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const bucket = process.env.CLOUDFLARE_R2_BUCKET || 'ai-girl-memes-media';
  const token = process.env.CLOUDFLARE_API_TOKEN;
  const force = process.argv.includes('--force');

  if (!accountId || !token) {
    console.error('Missing CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_API_TOKEN (set env vars or .env.cloudflare)');
    process.exit(1);
  }

  let files = [];
  try {
    files = (await fs.readdir(IMG_DIR)).filter((f) => !f.startsWith('.')).sort();
  } catch {
    console.log('No local site/dist/img directory found, nothing to upload.');
    return;
  }

  const existing = force ? new Map() : await listExistingObjects(accountId, bucket, token);
  const toUpload = [];

  for (const file of files) {
    const key = `img/${file}`;
    const stat = await fs.stat(path.join(IMG_DIR, file));
    if (!force && existing.get(key) === stat.size) {
      continue;
    }
    toUpload.push({ file, key, size: stat.size });
  }

  if (toUpload.length === 0) {
    console.log(`R2 bucket "${bucket}" is already up to date (${files.length} objects verified, 0 uploaded).`);
    return;
  }

  console.log(`Syncing ${toUpload.length}/${files.length} changed/new files to R2 bucket "${bucket}"...`);

  let uploaded = 0;
  for (const { file, key } of toUpload) {
    const body = await fs.readFile(path.join(IMG_DIR, file));
    const ext = path.extname(file).toLowerCase();
    const contentType = MIME[ext] || 'application/octet-stream';

    const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/r2/buckets/${bucket}/objects/${encodeURIComponent(key).replace(/%2F/g, '/')}`;

    let ok = false;
    let lastErr = '';
    for (let attempt = 1; attempt <= 4; attempt++) {
      const res = await fetch(url, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': contentType,
        },
        body,
      });
      if (res.ok) {
        ok = true;
        break;
      }
      lastErr = `${res.status} ${await res.text()}`;
      if (res.status >= 500 || res.status === 429) {
        await new Promise((r) => setTimeout(r, attempt * 1500));
        continue;
      }
      break;
    }

    if (!ok) {
      console.error(`Failed to upload ${key}: ${lastErr}`);
      process.exit(1);
    }
    uploaded++;
    console.log(`  [${uploaded}/${toUpload.length}] ${key} (${(body.length / 1024).toFixed(0)} KB)`);
  }

  console.log(`Done! Uploaded ${uploaded} new/updated objects (${files.length - uploaded} skipped).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
