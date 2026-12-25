/**
 * Namamasko Po! — App Entry Point
 */

import { SITE_CONFIG, BANKS } from './config.js';
import { createFestiveAudio } from './audio.js';
import { createFestiveEffects } from './effects.js';
import { createCardDeck } from './deck.js';

const ICON_SOUND_ON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.6 5.4a9.2 9.2 0 0 1 0 13.2"/></svg>`;
const ICON_SOUND_OFF = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M22 9l-6 6"/><path d="M16 9l6 6"/></svg>`;
const ICON_MUSIC_ON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>`;
const ICON_MUSIC_OFF = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/><path d="M3 3l18 18"/></svg>`;

function init() {
  const fxCanvas = document.getElementById('fx-canvas');
  const appShell = document.getElementById('app-shell');
  const gate = document.getElementById('gate');
  const gateOpenBtn = document.getElementById('gate-open');
  const gateSilentBtn = document.getElementById('gate-silent');

  const parolBtn = document.getElementById('parol-btn');
  const parolCaption = document.getElementById('parol-caption');
  const soundToggle = document.getElementById('toggle-sound');
  const musicToggle = document.getElementById('toggle-music');
  const toastEl = document.getElementById('toast');

  // Hydrate copy from config.js
  document.getElementById('gate-title').textContent = SITE_CONFIG.headline;
  document.getElementById('gate-message').textContent = SITE_CONFIG.greeting;
  document.getElementById('gate-open-label').textContent = SITE_CONFIG.gateButtonLabel;
  gateSilentBtn.textContent = SITE_CONFIG.gateSilentLabel;
  document.getElementById('hero-title').textContent = SITE_CONFIG.headline;
  document.getElementById('hero-subtitle').textContent = SITE_CONFIG.deckPrompt;
  document.getElementById('footer-main').textContent = SITE_CONFIG.footerNote;
  document.getElementById('footer-sub').textContent = SITE_CONFIG.footerSubnote;
  parolCaption.textContent = SITE_CONFIG.parolMessages[0] || '';

  if (SITE_CONFIG.displayName) {
    document.title = `${SITE_CONFIG.headline} — ${SITE_CONFIG.displayName}`;
  }

  const audio = createFestiveAudio();
  const effects = createFestiveEffects(fxCanvas);

  let toastTimer = null;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2600);
  }

  function syncAudioButtons() {
    const soundOn = !audio.isMuted();
    const musicOn = soundOn && audio.isMusicEnabled();

    soundToggle.setAttribute('aria-pressed', String(soundOn));
    soundToggle.setAttribute('aria-label', soundOn ? 'Mute all sounds' : 'Unmute sounds');
    soundToggle.innerHTML = soundOn ? ICON_SOUND_ON : ICON_SOUND_OFF;

    musicToggle.setAttribute('aria-pressed', String(musicOn));
    musicToggle.setAttribute('aria-label', musicOn ? 'Pause holiday music' : 'Play holiday music');
    musicToggle.innerHTML = musicOn ? ICON_MUSIC_ON : ICON_MUSIC_OFF;
  }

  syncAudioButtons();

  createCardDeck({
    banks: BANKS,
    stageEl: document.getElementById('deck-stage'),
    dockEl: document.getElementById('bank-dock'),
    modal: {
      root: document.getElementById('qr-modal'),
      title: document.getElementById('qr-modal-title'),
      img: document.getElementById('qr-modal-img'),
      holder: document.getElementById('qr-modal-holder'),
      digits: document.getElementById('qr-modal-digits'),
      hint: document.getElementById('qr-modal-hint'),
      closeBtn: document.getElementById('qr-modal-close')
    },
    audio,
    effects,
    onToast: showToast
  });

  function enterApp({ withSound }) {
    gate.classList.add('is-hidden');
    gate.setAttribute('aria-hidden', 'true');
    appShell.classList.remove('is-locked');

    const cx = window.innerWidth / 2;
    const cy = Math.min(window.innerHeight * 0.32, 260);
    effects.burstAt(cx, cy, 'celebrate');

    if (withSound) {
      audio.setMuted(false);
      audio.setMusicEnabled(true);
      audio.unlock().then(() => {
        audio.playOpenChime();
        audio.startMusic();
      });
    } else {
      audio.setMuted(true);
    }

    syncAudioButtons();

    const firstPill = document.querySelector('.bank-pill.is-active');
    if (firstPill) {
      window.setTimeout(() => firstPill.focus({ preventScroll: true }), 120);
    }
  }

  gateOpenBtn.addEventListener('click', () => enterApp({ withSound: true }));
  gateSilentBtn.addEventListener('click', () => enterApp({ withSound: false }));

  // Master Sound toggle
  soundToggle.addEventListener('click', (event) => {
    event.stopPropagation();
    const nextMuted = !audio.isMuted();
    if (!nextMuted) {
      audio.unlock().then(() => {
        audio.setMuted(false);
        audio.playSparkle();
        syncAudioButtons();
      });
    } else {
      audio.setMuted(true);
      syncAudioButtons();
    }
    showToast(nextMuted ? 'Sounds muted' : 'Sounds on!');
  });

  // Music Loop toggle
  musicToggle.addEventListener('click', (event) => {
    event.stopPropagation();
    if (audio.isMuted()) {
      audio.unlock().then(() => {
        audio.setMuted(false);
        audio.setMusicEnabled(true);
        audio.playSparkle();
        syncAudioButtons();
      });
      showToast('Holiday melody playing');
      return;
    }

    const nextMusic = !audio.isMusicEnabled();
    audio.setMusicEnabled(nextMusic);
    syncAudioButtons();
    showToast(nextMusic ? 'Holiday melody playing' : 'Music paused (SFX still on)');
  });

  // Interactive Capiz Parol cycles playful namamasko messages
  let quipIndex = 0;
  parolBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    const rect = parolBtn.getBoundingClientRect();
    effects.burstAt(rect.left + rect.width / 2, rect.top + rect.height / 2, 'sparkle');
    audio.unlock().then(() => audio.playSparkle());

    parolBtn.classList.remove('is-chiming');
    void parolBtn.offsetWidth;
    parolBtn.classList.add('is-chiming');

    const messages = SITE_CONFIG.parolMessages;
    if (messages && messages.length > 0) {
      quipIndex = (quipIndex + 1) % messages.length;
      const line = messages[quipIndex];
      parolCaption.textContent = line;
      showToast(line);
    }
  });

  // Tap anywhere on the midnight sky for golden sparkles & a gentle bell plink
  document.addEventListener('click', (event) => {
    if (!gate.classList.contains('is-hidden')) return;
    if (event.target.closest('button, a, .bank-card, .qr-modal__sheet')) return;
    effects.burstAt(event.clientX, event.clientY, 'sparkle');
    audio.unlock().then(() => audio.playSparkle());
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
