import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SITE_DIR = path.resolve(import.meta.dirname);
const REPO_DIR = path.resolve(SITE_DIR, '..');
const PROMPTS_DIR = path.join(REPO_DIR, 'prompts');
const OUTPUT_DIR = path.join(REPO_DIR, 'output');
const DIST_DIR = path.join(SITE_DIR, 'dist');
const DIST_CF_DIR = path.join(SITE_DIR, 'dist-cf');
const IMG_DIR = path.join(DIST_DIR, 'img');

const SITE_NAME = 'AI 娘翻车漫画集';
const SITE_TAGLINE = '取材自真实本地开发会话的二次元吐槽漫画——每一张都有聊天记录和报错日志作证。';
const SITE_ORIGIN = process.env.SITE_ORIGIN || 'https://memes.shgao.dev';

const CHARACTER_CATALOG = [
  { key: 'gemini', label: 'Gemini 娘', color: '#4f5bd5', match: [/gemini/i] },
  { key: 'claude', label: 'Claude 娘', color: '#d95d24', match: [/claude/i, /opus/i, /fable/i] },
  { key: 'gpt', label: 'GPT-6 Astra 娘', color: '#b58416', match: [/gpt/i, /astra/i, /codex/i] },
  { key: 'deepseek', label: 'DeepSeek 娘（大肥鱼）', color: '#1c6dd0', match: [/deepseek/i, /大肥鱼/, /鲸鱼/] },
  { key: 'antigravity', label: 'Antigravity', color: '#0f8b8d', match: [/antigravity/i] },
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatInlineCode(str) {
  return escapeHtml(str).replace(/`([^`]+)`/g, '<code>$1</code>');
}

function parsePromptMarkdown(filename, raw) {
  const slug = filename.replace(/\.md$/, '');
  const idMatch = slug.match(/^(\d+)-/);
  const id = idMatch ? idMatch[1] : slug;

  const titleMatch = raw.match(/^#\s+\d+\s*[·•\-]\s*(.+)$/m) || raw.match(/^#\s+(.+)$/m);
  const title = titleMatch ? titleMatch[1].trim() : slug;

  const imgMatch = raw.match(/\*\*成图\*\*：\s*`([^`]+)`/);
  const imageRel = imgMatch ? imgMatch[1].trim() : `output/${slug}.png`;
  const imageFilename = path.basename(imageRel);

  // Source: single-line or multi-line bullet block
  let source = '';
  const sourceSingle = raw.match(/^-\s+\*\*(?:会话来源|梗点来源)\*\*：\s*(.+)$/m);
  if (sourceSingle && sourceSingle[1].trim()) {
    source = sourceSingle[1].trim();
  } else {
    const sourceBlock = raw.match(/^-\s+\*\*(?:会话来源|梗点来源)\*\*：\s*\n((?:\s+-\s+.+\n?)+)/m);
    if (sourceBlock) {
      source = sourceBlock[1]
        .split('\n')
        .map((l) => l.replace(/^\s*-\s*/, '').trim())
        .filter(Boolean)
        .join('；');
    }
  }

  const refsMatch = raw.match(/^-\s+\*\*参考图\*\*：\s*(.+)$/m);
  const refsRaw = refsMatch ? refsMatch[1].trim() : '';

  // Sections
  const sections = {};
  const sectionRegex = /^##\s+(.+)$/gm;
  const matches = [...raw.matchAll(sectionRegex)];
  for (let i = 0; i < matches.length; i++) {
    const name = matches[i][1].trim();
    const start = matches[i].index + matches[i][0].length;
    const end = i + 1 < matches.length ? matches[i + 1].index : raw.length;
    sections[name] = raw.slice(start, end).trim();
  }

  // Quotes: prefer 提取原话*, fallback to 可见文字 inside 最终生图提示词
  let quotes = [];
  const quoteSectionKey = Object.keys(sections).find((k) => k.includes('原话') || k.includes('报错'));
  if (quoteSectionKey) {
    quotes = sections[quoteSectionKey]
      .split('\n')
      .map((l) => l.replace(/^\s*[-*]\s*/, '').trim())
      .filter(Boolean);
  }

  const promptText = sections['最终生图提示词'] || '';
  if (quotes.length === 0 && promptText) {
    const visibleLines = promptText
      .split('\n')
      .filter((l) => /^\s*\d+\.\s+/.test(l))
      .map((l) => l.replace(/^\s*\d+\.\s+/, '').trim());
    quotes = visibleLines;
  }

  // Character detection from title + refs + 角色绑定
  const roleBindText = `${title}\n${refsRaw}\n${promptText.split('可见文字')[0] || ''}`;
  const characters = CHARACTER_CATALOG.filter((ch) => {
    if (ch.key === 'antigravity') {
      return /antigravity/i.test(title) || /antigravity\s*沙盒/i.test(roleBindText);
    }
    return ch.match.some((re) => re.test(roleBindText));
  }).map(({ key, label, color }) => ({ key, label, color }));

  const teaser = (quotes[0] || source || title).replace(/`/g, '');

  return {
    id,
    slug,
    title,
    imageFilename,
    source,
    characters,
    quotes,
    teaser,
    promptText,
  };
}

function renderBadges(characters) {
  return `<div class="char-tags">${characters
    .map(
      (ch) =>
        `<span class="char-badge"><span class="char-badge-dot" style="background:${ch.color}"></span>${escapeHtml(ch.label)}</span>`
    )
    .join('')}</div>`;
}

function renderHead({ title, description, ogImage, ogUrl, cssHref }) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:image" content="${escapeHtml(ogImage)}" />
  <meta property="og:url" content="${escapeHtml(ogUrl)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <meta name="twitter:image" content="${escapeHtml(ogImage)}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;600;700;800&family=Noto+Serif+SC:wght@700;900&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="${cssHref}" />
</head>`;
}

function renderIndexHtml(comics) {
  const sortedDesc = [...comics].sort((a, b) => Number(b.id) - Number(a.id));
  const latest = sortedDesc[0];

  const charCounts = new Map(CHARACTER_CATALOG.map((c) => [c.key, 0]));
  for (const comic of comics) {
    for (const ch of comic.characters) {
      charCounts.set(ch.key, (charCounts.get(ch.key) || 0) + 1);
    }
  }

  const filterButtons = [
    `<button type="button" class="filter-pill is-active" data-char="all" aria-pressed="true">全部 <span class="pill-count">${comics.length}</span></button>`,
    ...CHARACTER_CATALOG.map(
      (ch) =>
        `<button type="button" class="filter-pill" data-char="${ch.key}" aria-pressed="false"><span class="char-dot" style="background:${ch.color}"></span>${escapeHtml(ch.label)} <span class="pill-count">${charCounts.get(ch.key) || 0}</span></button>`
    ),
  ].join('\n        ');

  const cardsHtml = sortedDesc
    .map(
      (c) => `
      <article class="comic-card" data-id="${c.id}">
        <div class="panel-strip">
          <span class="issue-stamp">No.${c.id}</span>
          ${renderBadges(c.characters)}
        </div>
        <button type="button" class="comic-thumb-btn" data-open-comic="${c.id}" aria-label="查看 No.${c.id} ${escapeHtml(c.title)}">
          <img src="${c.webp}" alt="${escapeHtml(c.title)}" loading="lazy" decoding="async" width="1200" height="675" />
        </button>
        <div class="comic-info">
          <h2 class="comic-title"><a href="./${c.id}/" data-open-comic="${c.id}">${escapeHtml(c.title)}</a></h2>
          <p class="comic-teaser">${escapeHtml(c.teaser)}</p>
          <div class="comic-foot">
            <a class="open-link" href="./${c.id}/" data-open-comic="${c.id}">展开原话与提示词</a>
          </div>
        </div>
      </article>`
    )
    .join('\n');

  const featuredHtml = latest
    ? `
    <section class="featured-section" id="featured-section" data-featured-id="${latest.id}" aria-label="最新收录">
      <article class="featured-card">
        <a href="./${latest.id}/" class="featured-media" data-open-comic="${latest.id}">
          <div class="panel-strip">
            <span class="issue-stamp">No.${latest.id}</span>
            <span class="featured-flag">最新一话</span>
          </div>
          <img src="${latest.webp}" alt="${escapeHtml(latest.title)}" width="1200" height="675" fetchpriority="high" />
        </a>
        <div class="featured-body">
          <div>
            ${renderBadges(latest.characters)}
            <h2 class="featured-title" style="margin-top:12px;">${escapeHtml(latest.title)}</h2>
            <blockquote class="featured-quote">${formatInlineCode(latest.quotes[0] || latest.source)}</blockquote>
          </div>
          <div class="featured-actions">
            <button type="button" class="btn-primary" data-open-comic="${latest.id}">展开本话与案发原话</button>
            <a class="btn-secondary" href="./${latest.id}/">独立分享页</a>
          </div>
        </div>
      </article>
    </section>`
    : '';

  const ogImg = latest ? `${SITE_ORIGIN}/${latest.og}` : `${SITE_ORIGIN}/`;

  return `${renderHead({
    title: SITE_NAME,
    description: SITE_TAGLINE,
    ogImage: ogImg,
    ogUrl: `${SITE_ORIGIN}/`,
    cssHref: './styles.css',
  })}
<body>
  <header class="masthead">
    <div class="wrap masthead-inner">
      <div class="brand-block">
        <div class="volume-stamp" aria-hidden="true">第一卷</div>
        <div>
          <h1 class="site-title">${SITE_NAME}</h1>
          <p class="site-subtitle">${SITE_TAGLINE}</p>
        </div>
      </div>
      <div class="masthead-meta">
        <div class="issue-counter">已收录 ${comics.length} 话</div>
        <div class="sort-toggle" role="group" aria-label="排序方式">
          <button type="button" class="sort-btn is-active" data-sort="desc">最新优先</button>
          <button type="button" class="sort-btn" data-sort="asc">从第 01 话</button>
        </div>
      </div>
    </div>
    <nav class="filter-bar" aria-label="按出场角色筛选">
      <div class="wrap filter-inner" id="filter-bar">
        ${filterButtons}
      </div>
    </nav>
  </header>

  <main class="wrap">
    ${featuredHtml}

    <section class="gallery-grid" id="gallery-grid" aria-label="漫画列表">
      ${cardsHtml}
    </section>

    <section class="empty-state" id="empty-state" hidden>
      <h2 class="empty-title" id="empty-title">暂无作品</h2>
      <p class="empty-desc" id="empty-desc"></p>
      <button type="button" class="btn-primary" id="reset-filter-btn">查看全部漫画</button>
    </section>
  </main>

  <div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-hidden="true" aria-labelledby="lb-title">
    <div class="lightbox-shell">
      <div class="lightbox-stage">
        <div class="lightbox-img-wrap">
          <img id="lb-img" src="" alt="" />
        </div>
        <div class="lightbox-bar">
          <div class="lightbox-nav">
            <button type="button" class="nav-btn" id="lb-prev">上一话</button>
            <button type="button" class="nav-btn" id="lb-next">下一话</button>
          </div>
          <div class="lightbox-nav">
            <a class="nav-btn" id="lb-original" href="#" target="_blank" rel="noopener">高清原图</a>
            <a class="nav-btn" id="lb-permalink" href="#">独立页</a>
            <button type="button" class="nav-btn" id="lb-copy">复制分享链接</button>
          </div>
        </div>
      </div>
      <aside class="lightbox-aside">
        <div class="lightbox-head">
          <div>
            <span class="lightbox-num" id="lb-num">No.01</span>
            <h2 class="lightbox-title" id="lb-title"></h2>
          </div>
          <button type="button" class="close-btn" id="lb-close" aria-label="关闭">×</button>
        </div>
        <div class="lightbox-scroll">
          <div id="lb-chars" class="char-tags"></div>
          <div class="detail-section">
            <h3>会话来源</h3>
            <p class="source-box" id="lb-source"></p>
          </div>
          <div class="detail-section">
            <h3>真实案发原话</h3>
            <ul class="quote-list" id="lb-quotes"></ul>
          </div>
          <details class="prompt-drawer" id="lb-prompt-wrap">
            <summary>展开生图提示词</summary>
            <pre class="prompt-content" id="lb-prompt"></pre>
          </details>
        </div>
      </aside>
    </div>
  </div>

  <footer class="site-footer">
    <div class="wrap footer-inner">
      <span>${SITE_NAME} · 取材自真实开发日常 · <a href="https://github.com/gsh20040816/ai-girl-memes/blob/main/NOTICE.md" target="_blank" rel="noopener" style="text-decoration:underline;">角色署名与非商业协议声明</a></span>
      <span>键盘快捷键：灯箱内支持 ← / → 翻页，Esc 关闭</span>
    </div>
  </footer>

  <script id="comics-data" type="application/json">${JSON.stringify(comics).replace(/</g, '\\u003c')}</script>
  <script src="./app.js" defer></script>
</body>
</html>
`;
}

function renderIssuePageHtml(comic, prevComic, nextComic) {
  const quotesHtml = (comic.quotes || [])
    .map((q) => `<li>${formatInlineCode(q)}</li>`)
    .join('\n');

  return `${renderHead({
    title: `No.${comic.id} ${comic.title} - ${SITE_NAME}`,
    description: comic.teaser,
    ogImage: `${SITE_ORIGIN}/${comic.og}`,
    ogUrl: `${SITE_ORIGIN}/${comic.id}/`,
    cssHref: '../styles.css',
  })}
<body>
  <header class="masthead">
    <div class="wrap masthead-inner">
      <div class="brand-block">
        <div class="volume-stamp" aria-hidden="true">第${comic.id}话</div>
        <div>
          <h1 class="site-title"><a href="../">${SITE_NAME}</a></h1>
          <p class="site-subtitle">No.${comic.id} · ${escapeHtml(comic.title)}</p>
        </div>
      </div>
      <div class="masthead-meta">
        <a class="btn-secondary" href="../">返回目录</a>
      </div>
    </div>
  </header>

  <main class="wrap">
    <div class="issue-page-top">
      <div class="lightbox-nav">
        ${prevComic ? `<a class="nav-btn" href="../${prevComic.id}/">上一话 No.${prevComic.id}</a>` : ''}
        ${nextComic ? `<a class="nav-btn" href="../${nextComic.id}/">下一话 No.${nextComic.id}</a>` : ''}
      </div>
      <div class="lightbox-nav">
        <a class="nav-btn" href="../${comic.full}" target="_blank" rel="noopener">查看高清原图</a>
      </div>
    </div>

    <article class="issue-reader">
      <div class="issue-reader-media">
        <img src="../${comic.webp}" alt="${escapeHtml(comic.title)}" width="1200" height="675" />
      </div>
      <div class="issue-reader-body">
        <div class="detail-section">
          ${renderBadges(comic.characters)}
          <h2 class="featured-title" style="margin:12px 0 16px;">No.${comic.id} ${escapeHtml(comic.title)}</h2>
          <h3>真实案发原话</h3>
          <ul class="quote-list" style="margin-top:8px;">
            ${quotesHtml}
          </ul>
        </div>
        <div style="display:flex;flex-direction:column;gap:18px;">
          <div class="detail-section">
            <h3>会话来源</h3>
            <p class="source-box">${comic.source ? formatInlineCode(comic.source) : '来自真实本地开发会话。'}</p>
          </div>
          <details class="prompt-drawer" open>
            <summary>生图提示词</summary>
            <pre class="prompt-content">${escapeHtml(comic.promptText)}</pre>
          </details>
        </div>
      </div>
    </article>
  </main>

  <footer class="site-footer">
    <div class="wrap footer-inner">
      <span>${SITE_NAME}</span>
      <a href="../">返回全部目录</a>
    </div>
  </footer>
</body>
</html>
`;
}

function render404Html() {
  return `${renderHead({
    title: `404 - ${SITE_NAME}`,
    description: SITE_TAGLINE,
    ogImage: `${SITE_ORIGIN}/`,
    ogUrl: `${SITE_ORIGIN}/404`,
    cssHref: '/styles.css',
  })}
<body>
  <main class="wrap" style="padding-top:80px;">
    <section class="empty-state">
      <h1 class="empty-title">404 · 这一话还没画出来</h1>
      <p class="empty-desc">你访问的编号不存在，回目录看看已经翻车的几话吧。</p>
      <a class="btn-primary" href="/">回到漫画目录</a>
    </section>
  </main>
</body>
</html>
`;
}

async function build() {
  await fs.rm(DIST_DIR, { recursive: true, force: true });
  await fs.rm(DIST_CF_DIR, { recursive: true, force: true });
  await fs.mkdir(IMG_DIR, { recursive: true });
  await fs.mkdir(DIST_CF_DIR, { recursive: true });

  const promptFiles = (await fs.readdir(PROMPTS_DIR))
    .filter((f) => f.endsWith('.md'))
    .sort((a, b) => a.localeCompare(b, 'en'));

  const comics = [];

  for (const file of promptFiles) {
    const raw = await fs.readFile(path.join(PROMPTS_DIR, file), 'utf8');
    const comic = parsePromptMarkdown(file, raw);
    const srcImg = path.join(OUTPUT_DIR, comic.imageFilename);

    const webpName = `${comic.slug}.webp`;
    const ogName = `${comic.slug}-og.jpg`;
    const fullName = comic.imageFilename;

    try {
      await fs.access(srcImg);
      await sharp(srcImg).resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 84 }).toFile(path.join(IMG_DIR, webpName));
      await sharp(srcImg).resize({ width: 1200, withoutEnlargement: true }).jpeg({ quality: 82 }).toFile(path.join(IMG_DIR, ogName));
      await fs.copyFile(srcImg, path.join(IMG_DIR, fullName));
    } catch {
      // In CI / GitHub builds where output/ is not in git, images are served from Cloudflare R2 at /img/*
    }

    comic.webp = `img/${webpName}`;
    comic.og = `img/${ogName}`;
    comic.full = `img/${fullName}`;
    comics.push(comic);
  }

  comics.sort((a, b) => Number(a.id) - Number(b.id));

  for (const targetDir of [DIST_DIR, DIST_CF_DIR]) {
    await fs.copyFile(path.join(SITE_DIR, 'src', 'styles.css'), path.join(targetDir, 'styles.css'));
    await fs.copyFile(path.join(SITE_DIR, 'src', 'app.js'), path.join(targetDir, 'app.js'));
    await fs.writeFile(path.join(targetDir, 'data.json'), JSON.stringify(comics, null, 2));
    await fs.writeFile(path.join(targetDir, 'index.html'), renderIndexHtml(comics));
    await fs.writeFile(path.join(targetDir, '404.html'), render404Html());

    for (let i = 0; i < comics.length; i++) {
      const comic = comics[i];
      const prevComic = i > 0 ? comics[i - 1] : null;
      const nextComic = i + 1 < comics.length ? comics[i + 1] : null;
      const issueDir = path.join(targetDir, comic.id);
      await fs.mkdir(issueDir, { recursive: true });
      await fs.writeFile(path.join(issueDir, 'index.html'), renderIssuePageHtml(comic, prevComic, nextComic));
    }
  }

  console.log(`Built ${comics.length} comics into ${DIST_DIR} and ${DIST_CF_DIR} (R2-backed)`);
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
