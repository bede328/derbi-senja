// Derbi Senja — audio.js
// Semua suara disintesis dengan WebAudio: peluit kick-off dan
// full-time, bunyi tendangan, dan sorak penonton saat gol.
// Tanpa file audio eksternal; konteks dibuat saat interaksi pertama.

export function createAudio() {
  let ctx = null;
  let crowdGain = null;
  let enabled = true;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      crowdGain = ctx.createGain();
      crowdGain.gain.value = 0;
      crowdGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0) {
    const ac = ensure();
    if (!ac || !enabled) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, ac.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + dur + 0.02);
  }

  function noiseBurst(dur, vol, filterFreq) {
    const ac = ensure();
    if (!ac || !enabled) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const gain = ac.createGain();
    gain.gain.value = vol;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start();
  }

  return {
    unlock() {
      ensure();
    },
    toggle() {
      enabled = !enabled;
      return enabled;
    },
    kick() {
      noiseBurst(0.09, 0.5, 900);
      tone(160, 0.08, 'sine', 0.25);
    },
    shoot() {
      noiseBurst(0.14, 0.6, 1400);
      tone(220, 0.1, 'triangle', 0.2);
    },
    whistle(times = 1) {
      for (let i = 0; i < times; i++) {
        tone(2350, 0.28, 'square', 0.12, i * 0.36);
        tone(2480, 0.28, 'square', 0.08, i * 0.36);
      }
    },
    goalCheer() {
      // Sorak: noise penonton + nada naik, lalu reda perlahan.
      noiseBurst(1.6, 0.7, 1100);
      tone(523, 0.5, 'triangle', 0.12);
      tone(659, 0.5, 'triangle', 0.12, 0.12);
      tone(784, 0.7, 'triangle', 0.14, 0.24);
    },
  };
}
