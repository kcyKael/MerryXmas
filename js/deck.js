/**
 * Symmetrical Fanned 5-Card Hand Controller
 * Supports pill taps, peeking-card taps, touch/pointer swipe, keyboard arrows,
 * smart QR saving (with FB/IG in-app browser fallback), optional Copy # for banks,
 * and full-screen QR zoom modal.
 */

const ICONS = {
  star: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.2 6.8L21 12l-6.8 2.7L12 21.5l-2.2-6.8L3 12l6.8-2.7L12 2.5z"/></svg>`,
  download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M7.5 10.5L12 15l4.5-4.5"/><path d="M4.5 19h15"/></svg>`,
  copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.2"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.5l5 5 10-11"/></svg>`,
  zoom: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></svg>`
};

function isInAppBrowser() {
  const ua = navigator.userAgent || '';
  return /FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\/|Twitter|TikTok/i.test(ua);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatMaskedAccount(bank) {
  if (typeof bank.maskedLabel === 'string' && bank.maskedLabel.trim().length > 0) {
    return bank.maskedLabel.trim();
  }
  const raw = bank.lastDigits ?? bank.last3Digits ?? '';
  const cleaned = String(raw).replace(/\D/g, '').slice(-4);
  return cleaned ? `•••• ${cleaned}` : '••••';
}

function hasCopyableNumber(bank) {
  return bank.type === 'bank' && typeof bank.accountNumber === 'string' && bank.accountNumber.trim().length > 0;
}

function renderQrWithQuietZone(src, size = 900, pad = 68) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);

        const maxDraw = size - pad * 2;
        const natW = img.naturalWidth || maxDraw;
        const natH = img.naturalHeight || maxDraw;
        const scale = Math.min(maxDraw / natW, maxDraw / natH);
        const drawW = natW * scale;
        const drawH = natH * scale;
        const dx = (size - drawW) / 2;
        const dy = (size - drawH) / 2;

        ctx.drawImage(img, dx, dy, drawW, drawH);
        resolve(canvas.toDataURL('image/png'));
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = reject;
    img.src = src;
  });
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to textarea fallback
    }
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

export function createCardDeck({ banks, stageEl, dockEl, modal, audio, effects, onToast }) {
  let activeIndex = 0;
  let pointerStartX = null;
  let pointerStartY = null;
  let lastTriggerEl = null;

  const cards = [];
  const pills = [];

  function computeSlot(index) {
    const total = banks.length;
    // Maps symmetrically to -2, -1, 0, +1, +2 for 5 cards
    return ((index - activeIndex + total + Math.floor(total / 2)) % total) - Math.floor(total / 2);
  }

  function updateFan() {
    cards.forEach((card, i) => {
      const slot = computeSlot(i);
      const isActive = slot === 0;
      card.dataset.slot = String(slot);
      card.setAttribute('aria-hidden', String(!isActive));
      const controls = card.querySelectorAll('button');
      controls.forEach((btn) => {
        btn.tabIndex = isActive ? 0 : -1;
      });
    });

    pills.forEach((pill, i) => {
      const isActive = i === activeIndex;
      pill.classList.toggle('is-active', isActive);
      pill.setAttribute('aria-selected', String(isActive));
    });
  }

  function setActive(index, { silent = false } = {}) {
    const total = banks.length;
    const nextIndex = ((index % total) + total) % total;
    if (nextIndex === activeIndex) return;
    activeIndex = nextIndex;
    updateFan();
    if (!silent) {
      audio.playCardSwitch(activeIndex);
    }
  }

  function openModal(bank, { mode = 'zoom', imgSrc = bank.qrImage, triggerEl = null } = {}) {
    lastTriggerEl = triggerEl || document.activeElement;
    modal.root.style.setProperty('--modal-accent', bank.accent);
    modal.title.textContent = `${bank.name} QR`;
    modal.img.src = imgSrc;
    modal.img.alt = `${bank.name} QR code`;
    modal.holder.textContent = bank.accountName;
    modal.digits.textContent = formatMaskedAccount(bank);
    modal.hint.textContent =
      mode === 'save'
        ? 'In-app browser detected: long-press the QR code above and tap "Save to Photos".'
        : 'Bright screen ready for scanning — or long-press the QR to save it.';
    modal.root.classList.add('is-open');
    modal.root.setAttribute('aria-hidden', 'false');
    modal.closeBtn.focus();
  }

  function closeModal() {
    if (!modal.root.classList.contains('is-open')) return;
    modal.root.classList.remove('is-open');
    modal.root.setAttribute('aria-hidden', 'true');
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  async function handleSaveQr(bank, btn) {
    audio.unlock();
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    let downloadUrl = bank.qrImage;
    let fileExt = 'png';

    try {
      downloadUrl = await renderQrWithQuietZone(bank.qrImage, 900, 68);
    } catch {
      downloadUrl = bank.qrImage;
      const match = bank.qrImage.match(/\.([a-z0-9]+)(?:\?.*)?$/i);
      fileExt = match ? match[1].toLowerCase() : 'jpg';
    }

    if (isInAppBrowser()) {
      effects.burstAt(cx, cy, 'celebrate');
      audio.playSuccess();
      openModal(bank, { mode: 'save', imgSrc: downloadUrl, triggerEl: btn });
      onToast(`Long-press the ${bank.name} QR to save.`);
      return;
    }

    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `namamasko-${bank.id}-qr.${fileExt}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    effects.burstAt(cx, cy, 'celebrate');
    audio.playSuccess();
    onToast(`${bank.name} QR saved! Salamat po!`);
  }

  async function handleCopyNumber(bank, btn) {
    audio.unlock();
    const ok = await copyText(bank.accountNumber.trim());
    const rect = btn.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    if (!ok) {
      onToast(`Could not copy automatically — please save the ${bank.name} QR.`);
      return;
    }

    effects.burstAt(cx, cy, 'celebrate');
    audio.playSuccess();

    const originalHtml = btn.innerHTML;
    btn.classList.add('is-copied');
    btn.innerHTML = `${ICONS.check}<span>Copied!</span>`;
    onToast(`${bank.name} number copied (${formatMaskedAccount(bank)})`);

    window.setTimeout(() => {
      btn.classList.remove('is-copied');
      btn.innerHTML = originalHtml;
    }, 1800);
  }

  function render() {
    stageEl.innerHTML = '';
    dockEl.innerHTML = '';
    cards.length = 0;
    pills.length = 0;

    banks.forEach((bank, index) => {
      const showCopy = hasCopyableNumber(bank);

      const card = document.createElement('article');
      card.className = 'bank-card';
      card.dataset.bank = bank.id;
      card.style.setProperty('--card-accent', bank.accent);
      card.style.setProperty('--card-accent-soft', bank.accentSoft);
      card.setAttribute('role', 'tabpanel');
      card.id = `panel-${bank.id}`;
      card.setAttribute('aria-labelledby', `tab-${bank.id}`);

      card.innerHTML = `
        <div class="bank-card__corners" aria-hidden="true">
          <span class="bank-card__corner">
            <span class="bank-card__dot"></span>
            <span>${escapeHtml(bank.shortLabel)}</span>
          </span>
          <span class="bank-card__corner bank-card__corner--right">
            <span class="bank-card__dot"></span>
            <span>${escapeHtml(bank.shortLabel)}</span>
          </span>
        </div>

        <div class="bank-card__body">
          <div class="bank-card__head">
            <div class="bank-card__name-wrap">
              <h2 class="bank-card__title">${escapeHtml(bank.name)}</h2>
              <span class="bank-card__type">${escapeHtml(bank.typeLabel)}</span>
            </div>
            <span class="bank-card__star">${ICONS.star}</span>
          </div>

          <button type="button" class="bank-card__qr-btn" data-action="zoom" aria-label="Zoom ${escapeHtml(bank.name)} QR code">
            <img class="bank-card__qr-img" src="${escapeHtml(bank.qrImage)}" alt="${escapeHtml(bank.name)} QR code" loading="eager" decoding="async" />
            <span class="bank-card__zoom-hint" aria-hidden="true">${ICONS.zoom}</span>
          </button>

          <div class="bank-card__meta">
            <span class="bank-card__holder">${escapeHtml(bank.accountName)}</span>
            <span class="bank-card__masked">${escapeHtml(formatMaskedAccount(bank))}</span>
          </div>

          <div class="bank-card__actions">
            <button type="button" class="card-btn card-btn--primary" data-action="save">
              ${ICONS.download}
              <span>Save QR</span>
            </button>
            ${
              showCopy
                ? `<button type="button" class="card-btn card-btn--secondary" data-action="copy">
                    ${ICONS.copy}
                    <span>Copy #</span>
                  </button>`
                : ''
            }
          </div>
        </div>
      `;

      // Tapping any peeking background card brings it straight to front
      card.addEventListener('click', (event) => {
        if (index !== activeIndex) {
          event.stopPropagation();
          audio.unlock();
          setActive(index);
        }
      });

      const zoomBtn = card.querySelector('[data-action="zoom"]');
      zoomBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        if (index !== activeIndex) return;
        audio.unlock();
        audio.playSparkle();
        openModal(bank, { mode: 'zoom', triggerEl: zoomBtn });
      });

      const saveBtn = card.querySelector('[data-action="save"]');
      saveBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        if (index !== activeIndex) return;
        handleSaveQr(bank, saveBtn);
      });

      const copyBtn = card.querySelector('[data-action="copy"]');
      if (copyBtn) {
        copyBtn.addEventListener('click', (event) => {
          event.stopPropagation();
          if (index !== activeIndex) return;
          handleCopyNumber(bank, copyBtn);
        });
      }

      stageEl.appendChild(card);
      cards.push(card);

      // Thumb-zone selector pill
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'bank-pill';
      pill.id = `tab-${bank.id}`;
      pill.style.setProperty('--pill-accent', bank.accent);
      pill.setAttribute('role', 'tab');
      pill.setAttribute('aria-controls', `panel-${bank.id}`);
      pill.setAttribute('aria-selected', 'false');
      pill.innerHTML = `<span class="bank-pill__dot" aria-hidden="true"></span><span>${escapeHtml(bank.shortLabel)}</span>`;
      pill.addEventListener('click', (event) => {
        event.stopPropagation();
        audio.unlock();
        setActive(index);
      });
      dockEl.appendChild(pill);
      pills.push(pill);
    });

    updateFan();
  }

  // Horizontal swipe gesture on the deck stage
  stageEl.addEventListener('pointerdown', (event) => {
    if (event.button && event.button !== 0) return;
    pointerStartX = event.clientX;
    pointerStartY = event.clientY;
  });

  stageEl.addEventListener('pointerup', (event) => {
    if (pointerStartX === null || pointerStartY === null) return;
    const dx = event.clientX - pointerStartX;
    const dy = event.clientY - pointerStartY;
    pointerStartX = null;
    pointerStartY = null;

    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      audio.unlock();
      if (dx < 0) setActive(activeIndex + 1);
      else setActive(activeIndex - 1);
    }
  });

  stageEl.addEventListener('pointercancel', () => {
    pointerStartX = null;
    pointerStartY = null;
  });

  // Keyboard navigation
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal.root.classList.contains('is-open')) {
      closeModal();
      return;
    }
    if (modal.root.classList.contains('is-open')) return;
    if (event.target.closest('input, textarea, select')) return;

    if (event.key === 'ArrowRight') {
      audio.unlock();
      setActive(activeIndex + 1);
    } else if (event.key === 'ArrowLeft') {
      audio.unlock();
      setActive(activeIndex - 1);
    } else if (event.key === 'Home') {
      audio.unlock();
      setActive(0);
    } else if (event.key === 'End') {
      audio.unlock();
      setActive(banks.length - 1);
    }
  });

  // Modal close wiring
  modal.closeBtn.addEventListener('click', closeModal);
  modal.root.addEventListener('click', (event) => {
    if (event.target === modal.root) closeModal();
  });

  render();

  return {
    setActive,
    getActiveIndex: () => activeIndex,
    closeModal
  };
}
