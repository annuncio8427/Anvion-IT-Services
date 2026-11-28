(() => {
  'use strict';

  const FALLBACK_GBP_URL = 'https://share.google/EISNUuvcmOfdXeBbe';

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = String(text);
    return el;
  }

  function renderStars(count) {
    const clamped = Math.max(1, Math.min(5, Math.round(Number(count) || 5)));
    return '★'.repeat(clamped) + '☆'.repeat(5 - clamped);
  }

  function buildAvatar(review) {
    const authorName = review.authorName || 'Google Reviewer';
    const initial = authorName.trim().charAt(0).toUpperCase() || 'G';

    if (review.authorPhotoUri && /^https:\/\//i.test(review.authorPhotoUri)) {
      const wrap = createEl('div', 'w-10 h-10 rounded-full overflow-hidden border border-white/15 bg-white/10 shrink-0');
      const img = document.createElement('img');
      img.src = review.authorPhotoUri;
      img.alt = authorName;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      img.className = 'w-full h-full object-cover';
      img.addEventListener('error', () => {
        wrap.replaceChildren(createEl('span', 'text-xs font-bold text-brand-blue', initial));
        wrap.className = 'w-10 h-10 rounded-full bg-brand-blue/15 border border-brand-blue/30 flex items-center justify-center shrink-0';
      });
      wrap.appendChild(img);
      return wrap;
    }

    return createEl(
      'div',
      'w-10 h-10 rounded-full bg-brand-blue/15 border border-brand-blue/30 flex items-center justify-center font-bold text-brand-blue text-xs shrink-0',
      initial
    );
  }

  function buildReviewCard(review, profileUrl) {
    const card = createEl(
      'article',
      'tech-border rounded-2xl p-6 bg-surface flex flex-col justify-between hover:border-brand-blue/40 transition-all'
    );

    const top = document.createElement('div');
    const stars = createEl('div', 'text-amber-400 text-sm tracking-widest mb-3', renderStars(review.rating));
    top.appendChild(stars);

    const quoteText = (review.text || '').trim();
    const quote = createEl(
      'p',
      'text-neutral-300 text-sm leading-relaxed',
      quoteText || 'Rated 5 stars on Google Business Profile.'
    );
    top.appendChild(quote);
    card.appendChild(top);

    const footer = createEl('footer', 'mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-3');
    const authorWrap = createEl('div', 'flex items-center gap-3 min-w-0');
    authorWrap.appendChild(buildAvatar(review));

    const meta = createEl('div', 'min-w-0');
    meta.appendChild(createEl('p', 'text-white text-xs font-bold truncate', review.authorName || 'Google Reviewer'));
    const subLabel = [review.relativeTime, 'Google Review'].filter(Boolean).join(' • ');
    meta.appendChild(createEl('p', 'text-[10px] text-neutral-400 truncate', subLabel));
    authorWrap.appendChild(meta);
    footer.appendChild(authorWrap);

    const verifyLink = createEl(
      'a',
      'text-[10px] font-mono font-semibold text-brand-blue hover:underline shrink-0',
      'Google'
    );
    verifyLink.href = review.authorUri && /^https:\/\//i.test(review.authorUri) ? review.authorUri : profileUrl;
    verifyLink.target = '_blank';
    verifyLink.rel = 'noopener noreferrer';
    footer.appendChild(verifyLink);

    card.appendChild(footer);
    return card;
  }

  async function initGoogleReviews() {
    const section = document.getElementById('googleReviewsSection');
    if (!section || !window.location.protocol.startsWith('http')) return;

    const grid = document.getElementById('googleReviewsGrid');
    const badge = document.getElementById('gbpRatingBadge');
    const notice = document.getElementById('googleReviewsConnectNotice');

    try {
      const response = await fetch('/api/google-reviews');
      if (!response.ok) return;
      const data = await response.json();
      const profileUrl = data.profileUrl || FALLBACK_GBP_URL;

      if (!data.configured || data.unavailable || !Array.isArray(data.reviews) || data.reviews.length === 0) {
        return;
      }

      if (badge && data.rating) {
        const countLabel = data.totalReviews ? ` (${data.totalReviews} Google reviews)` : ' on Google';
        badge.textContent = `★ ${Number(data.rating).toFixed(1)}${countLabel}`;
        badge.classList.remove('hidden');
      }

      if (grid) {
        grid.replaceChildren(...data.reviews.slice(0, 6).map((review) => buildReviewCard(review, profileUrl)));
        grid.classList.remove('hidden');
      }

      if (notice) {
        notice.classList.add('hidden');
      }
    } catch (error) {
      console.warn('[ANVION Google Reviews] Unable to load live reviews:', error.message);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGoogleReviews);
  } else {
    initGoogleReviews();
  }
})();
