(() => {
  const dataEl = document.getElementById('comics-data');
  if (!dataEl) return;

  const comics = JSON.parse(dataEl.textContent || '[]');
  const byId = new Map(comics.map((c) => [c.id, c]));

  const filterBar = document.getElementById('filter-bar');
  const gallery = document.getElementById('gallery-grid');
  const featuredSection = document.getElementById('featured-section');
  const emptyState = document.getElementById('empty-state');
  const emptyTitle = document.getElementById('empty-title');
  const emptyDesc = document.getElementById('empty-desc');
  const sortBtns = document.querySelectorAll('[data-sort]');

  // Lightbox elements
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbNum = document.getElementById('lb-num');
  const lbTitle = document.getElementById('lb-title');
  const lbChars = document.getElementById('lb-chars');
  const lbSource = document.getElementById('lb-source');
  const lbQuotes = document.getElementById('lb-quotes');
  const lbPrompt = document.getElementById('lb-prompt');
  const lbPromptWrap = document.getElementById('lb-prompt-wrap');
  const lbOriginal = document.getElementById('lb-original');
  const lbPermalink = document.getElementById('lb-permalink');
  const lbCopy = document.getElementById('lb-copy');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');
  const lbClose = document.getElementById('lb-close');

  let activeChar = 'all';
  let sortOrder = 'desc';
  let visibleList = [...comics];
  let currentId = null;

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

  function applyFilterAndSort() {
    const filtered =
      activeChar === 'all'
        ? [...comics]
        : comics.filter((c) => c.characters.some((ch) => ch.key === activeChar));

    filtered.sort((a, b) =>
      sortOrder === 'desc' ? Number(b.id) - Number(a.id) : Number(a.id) - Number(b.id)
    );

    visibleList = filtered;

    if (featuredSection) {
      featuredSection.hidden = activeChar !== 'all' || sortOrder !== 'desc';
    }

    if (!gallery || !emptyState) return;

    const cards = Array.from(gallery.querySelectorAll('.comic-card'));
    const cardMap = new Map(cards.map((el) => [el.dataset.id, el]));

    cards.forEach((el) => {
      el.hidden = true;
    });

    if (filtered.length === 0) {
      emptyState.hidden = false;
      if (activeChar === 'deepseek') {
        emptyTitle.textContent = '大肥鱼（DeepSeek 娘）还在赶稿中';
        emptyDesc.textContent =
          '目前收录的 10 话里大肥鱼暂未客串。等下次抓到 DeepSeek 翻车名场面，第一时间给她安排专场。';
      } else {
        emptyTitle.textContent = '这一分类暂时没有收录作品';
        emptyDesc.textContent = '切换其他角色标签，或查看全部漫画。';
      }
      return;
    }

    emptyState.hidden = true;
    const hideFeaturedDuplicate = activeChar === 'all' && sortOrder === 'desc' && featuredSection;
    const featuredId = hideFeaturedDuplicate ? featuredSection.dataset.featuredId : null;

    filtered.forEach((item) => {
      const card = cardMap.get(item.id);
      if (!card) return;
      card.hidden = item.id === featuredId;
      gallery.appendChild(card);
    });
  }

  function openLightbox(id) {
    const item = byId.get(id);
    if (!item || !lightbox) return;
    currentId = id;

    lbImg.src = item.webp;
    lbImg.alt = item.title;
    lbNum.textContent = `No.${item.id}`;
    lbTitle.textContent = item.title;

    lbChars.innerHTML = item.characters
      .map(
        (ch) =>
          `<span class="char-badge"><span class="char-badge-dot" style="background:${ch.color}"></span>${escapeHtml(ch.label)}</span>`
      )
      .join('');

    lbSource.innerHTML = item.source ? formatInlineCode(item.source) : '来自真实本地开发会话。';

    lbQuotes.innerHTML = (item.quotes || [])
      .map((q) => `<li>${formatInlineCode(q)}</li>`)
      .join('');

    lbPrompt.textContent = item.promptText || '';
    if (lbPromptWrap) lbPromptWrap.open = false;

    lbOriginal.href = item.full;
    lbPermalink.href = `./${item.id}/`;
    lbCopy.textContent = '复制分享链接';

    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    if (window.location.hash !== `#${id}`) {
      history.replaceState(null, '', `#${id}`);
    }
    lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    currentId = null;
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }

  function stepLightbox(delta) {
    if (!currentId || visibleList.length === 0) return;
    const idx = visibleList.findIndex((c) => c.id === currentId);
    const nextIdx = (idx + delta + visibleList.length) % visibleList.length;
    openLightbox(visibleList[nextIdx].id);
  }

  // Event bindings
  if (filterBar) {
    filterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-char]');
      if (!btn) return;
      activeChar = btn.dataset.char;
      filterBar.querySelectorAll('[data-char]').forEach((el) => {
        el.classList.toggle('is-active', el === btn);
        el.setAttribute('aria-pressed', el === btn ? 'true' : 'false');
      });
      applyFilterAndSort();
    });
  }

  sortBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      sortOrder = btn.dataset.sort;
      sortBtns.forEach((el) => {
        el.classList.toggle('is-active', el === btn);
      });
      applyFilterAndSort();
    });
  });

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-comic]');
    if (trigger) {
      e.preventDefault();
      openLightbox(trigger.dataset.openComic);
      return;
    }
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', () => stepLightbox(-1));
  if (lbNext) lbNext.addEventListener('click', () => stepLightbox(1));

  if (lbCopy) {
    lbCopy.addEventListener('click', async () => {
      if (!currentId) return;
      const url = new URL(`./${currentId}/`, window.location.href).href;
      try {
        await navigator.clipboard.writeText(url);
        lbCopy.textContent = '已复制链接';
      } catch {
        lbCopy.textContent = url;
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    if (e.key === 'ArrowRight') stepLightbox(1);
  });

  // Reset filter button inside empty state
  const resetBtn = document.getElementById('reset-filter-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      const allBtn = filterBar?.querySelector('[data-char="all"]');
      if (allBtn) allBtn.click();
    });
  }

  applyFilterAndSort();

  // Open comic if URL hash matches (#01 .. #10)
  const initialHash = window.location.hash.replace(/^#/, '');
  if (initialHash && byId.has(initialHash)) {
    openLightbox(initialHash);
  }
})();
