/**
 * Pure Web Audio API Festive Sound Engine
 * Zero external audio assets required.
 */

const PENTATONIC_HZ = [523.25, 587.33, 659.25, 783.99, 880.0]; // C5, D5, E5, G5, A5
const SPARKLE_HZ = [1318.51, 1567.98, 1760.0, 2093.0]; // E6, G6, A6, C7

// Public domain: "We Wish You a Merry Christmas" (gentle music-box arrangement)
// [noteHz, durationBeats] — 0 Hz = rest
const MELODY = [
  // Pick-up & Phrase 1
  [392.0, 1],
  [523.25, 1], [523.25, 0.5], [587.33, 0.5], [523.25, 0.5], [493.88, 0.5],
  [440.0, 1], [440.0, 1], [440.0, 1],
  // Phrase 2
  [587.33, 1], [587.33, 0.5], [659.25, 0.5], [587.33, 0.5], [523.25, 0.5],
  [493.88, 1], [392.0, 1], [392.0, 1],
  // Phrase 3
  [659.25, 1], [659.25, 0.5], [698.46, 0.5], [659.25, 0.5], [587.33, 0.5],
  [523.25, 1], [440.0, 1], [392.0, 0.5], [392.0, 0.5],
  [440.0, 1], [587.33, 1], [493.88, 1],
  [523.25, 2], [0, 1],
  // Bridge: "Good tidings we bring..."
  [392.0, 1],
  [523.25, 1], [523.25, 1], [523.25, 1],
  [493.88, 2], [493.88, 1],
  [523.25, 1], [493.88, 1], [440.0, 1],
  [392.0, 2], [587.33, 1],
  // Closing
  [659.25, 1], [587.33, 1], [523.25, 1],
  [783.99, 1], [392.0, 1], [392.0, 0.5], [392.0, 0.5],
  [440.0, 1], [587.33, 1], [493.88, 1],
  [523.25, 2.5], [0, 1.5]
];

const BASS_PATTERN = [
  [130.81, 3], [174.61, 3], [146.83, 3], [196.0, 3],
  [164.81, 3], [174.61, 3], [196.0, 3], [130.81, 3]
];

export function createFestiveAudio() {
  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;
  let noiseBuffer = null;

  let muted = false;
  let musicEnabled = true;
  let musicTimer = null;
  let musicPlaying = false;
  let melodyIndex = 0;
  let bassIndex = 0;
  let nextNoteTime = 0;
  let nextBassTime = 0;
  let wasPlayingBeforeHide = false;

  const BEAT_SECONDS = 0.44; // Cozy ~136 BPM waltz feel
  const MASTER_GAIN = 0.95;

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    ctx = new AudioCtx();

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -8;
    compressor.knee.value = 12;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.005;
    compressor.release.value = 0.15;
    compressor.connect(ctx.destination);

    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : MASTER_GAIN;
    masterGain.connect(compressor);

    musicGain = ctx.createGain();
    musicGain.gain.value = 0.34;
    musicGain.connect(masterGain);

    sfxGain = ctx.createGain();
    sfxGain.gain.value = 0.98;
    sfxGain.connect(masterGain);

    // Reusable soft white-noise buffer for card-flick & sleigh-bell shimmer
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * 0.4);
    noiseBuffer = ctx.createBuffer(1, length, sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    return ctx;
  }

  function unlock() {
    const c = ensureContext();
    if (!c) return Promise.resolve(false);
    if (c.state === 'suspended') {
      return c.resume().then(() => true).catch(() => false);
    }
    return Promise.resolve(true);
  }

  function playCelestaNote(freq, startTime, duration, volume = 0.25, target = sfxGain) {
    if (!ctx || !target || freq <= 0) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, startTime);
    filter.Q.value = 0.7;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(volume, startTime + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    const harmGain = ctx.createGain();
    harmGain.gain.value = 0.14;

    osc1.connect(filter);
    osc2.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(env);
    env.connect(target);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.03);
    osc2.stop(startTime + duration + 0.03);
  }

  function playBassPad(freq, startTime, duration) {
    if (!ctx || !musicGain || freq <= 0) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, startTime);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(0.11, startTime + 0.06);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    osc.connect(filter);
    filter.connect(env);
    env.connect(musicGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  function playNoiseBurst(startTime, duration, filterType, freq, q, volume) {
    if (!ctx || !noiseBuffer || !sfxGain) return;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, startTime);
    filter.Q.value = q;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(volume, startTime + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(filter);
    filter.connect(env);
    env.connect(sfxGain);

    src.start(startTime);
    src.stop(startTime + duration + 0.02);
  }

  function playSleighShimmer(startTime) {
    // Gentle sleigh-bell rattle using staggered high-pass bursts
    [0, 0.07, 0.14].forEach((offset, idx) => {
      playNoiseBurst(startTime + offset, 0.11, 'highpass', 6200 + idx * 900, 1.4, 0.07 - idx * 0.015);
    });
  }

  function playOpenChime() {
    if (muted) return;
    const c = ensureContext();
    if (!c || c.state !== 'running') return;
    const now = c.currentTime + 0.02;
    const chord = [523.25, 659.25, 783.99, 987.77, 1174.66]; // Cmaj9 arpeggio
    chord.forEach((hz, i) => {
      playCelestaNote(hz, now + i * 0.075, 1.25 - i * 0.08, 0.2);
    });
    playSleighShimmer(now + 0.1);
  }

  function playCardSwitch(index = 0) {
    if (muted) return;
    const c = ensureContext();
    if (!c || c.state !== 'running') return;
    const now = c.currentTime;
    // Soft paper-card flick
    playNoiseBurst(now, 0.045, 'bandpass', 1800, 1.2, 0.11);
    // Warm pentatonic bell note unique to each bank
    const note = PENTATONIC_HZ[((index % 5) + 5) % 5];
    playCelestaNote(note, now + 0.015, 0.42, 0.18);
  }

  function playSuccess() {
    if (muted) return;
    const c = ensureContext();
    if (!c || c.state !== 'running') return;
    const now = c.currentTime + 0.01;
    [783.99, 987.77, 1174.66].forEach((hz, i) => {
      playCelestaNote(hz, now + i * 0.085, 0.85, 0.22);
    });
    playNoiseBurst(now + 0.18, 0.16, 'highpass', 7200, 1.6, 0.055);
  }

  function playSparkle() {
    if (muted) return;
    const c = ensureContext();
    if (!c || c.state !== 'running') return;
    const now = c.currentTime;
    const note = SPARKLE_HZ[Math.floor(Math.random() * SPARKLE_HZ.length)];
    playCelestaNote(note, now, 0.55, 0.14);
  }

  function scheduler() {
    if (!musicPlaying || !ctx || ctx.state !== 'running') return;
    const lookAhead = 0.25;

    while (nextNoteTime < ctx.currentTime + lookAhead) {
      const [hz, beats] = MELODY[melodyIndex];
      const dur = beats * BEAT_SECONDS;
      if (hz > 0) {
        playCelestaNote(hz, nextNoteTime, dur * 1.35, 0.34, musicGain);
      }
      nextNoteTime += dur;
      melodyIndex = (melodyIndex + 1) % MELODY.length;
    }

    while (nextBassTime < ctx.currentTime + lookAhead) {
      const [hz, beats] = BASS_PATTERN[bassIndex];
      const dur = beats * BEAT_SECONDS;
      playBassPad(hz, nextBassTime, dur * 1.05);
      nextBassTime += dur;
      bassIndex = (bassIndex + 1) % BASS_PATTERN.length;
    }
  }

  function startMusic() {
    if (musicPlaying) return;
    if (!musicEnabled || muted) return;
    const c = ensureContext();
    if (!c) return;
    if (c.state !== 'running') {
      c.resume().then(() => {
        if (!musicPlaying && musicEnabled && !muted) beginLoop();
      }).catch(() => {});
      return;
    }
    beginLoop();
  }

  function beginLoop() {
    if (!ctx || musicPlaying) return;
    musicPlaying = true;
    nextNoteTime = ctx.currentTime + 0.18;
    nextBassTime = ctx.currentTime + 0.18 + BEAT_SECONDS; // Align after pickup beat
    melodyIndex = 0;
    bassIndex = 0;
    scheduler();
    musicTimer = window.setInterval(scheduler, 90);
  }

  function stopMusic() {
    musicPlaying = false;
    if (musicTimer !== null) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    if (ctx && masterGain) {
      masterGain.gain.setTargetAtTime(muted ? 0 : MASTER_GAIN, ctx.currentTime, 0.03);
    }
    if (muted) {
      stopMusic();
    } else if (musicEnabled) {
      startMusic();
    }
  }

  function setMusicEnabled(nextEnabled) {
    musicEnabled = Boolean(nextEnabled);
    if (!musicEnabled) {
      stopMusic();
    } else if (!muted) {
      startMusic();
    }
  }

  // Pause cleanly when switching away (e.g., opening a banking app)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      wasPlayingBeforeHide = musicPlaying;
      if (musicPlaying) stopMusic();
    } else if (wasPlayingBeforeHide && musicEnabled && !muted) {
      wasPlayingBeforeHide = false;
      unlock().then(() => startMusic());
    }
  });

  return {
    unlock,
    playOpenChime,
    playCardSwitch,
    playSuccess,
    playSparkle,
    startMusic,
    stopMusic,
    setMuted,
    setMusicEnabled,
    isMuted: () => muted,
    isMusicEnabled: () => musicEnabled
  };
}
