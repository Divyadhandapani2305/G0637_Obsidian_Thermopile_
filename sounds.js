// Web Audio sound effects. No external audio files are required.
let AC = null;
let soundEnabled = true;

function ac() {
  if (!soundEnabled) return;
  if (!AC) {
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); }
    catch (error) { return; }
  }
  if (AC && AC.state === "suspended") AC.resume();
}

function tone(frequency, duration, type = "sine", volume = 0.08, endFrequency = null) {
  if (!soundEnabled) return;
  ac();
  if (!AC) return;
  try {
    const osc = AC.createOscillator();
    const gain = AC.createGain();
    const start = AC.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, start);
    if (endFrequency) osc.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain);
    gain.connect(AC.destination);
    osc.start(start);
    osc.stop(start + duration);
  } catch (error) {}
}

function noise(duration = 0.35, volume = 0.12) {
  if (!soundEnabled) return;
  ac();
  if (!AC) return;
  try {
    const length = Math.max(1, AC.sampleRate * duration | 0);
    const buffer = AC.createBuffer(1, length, AC.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = AC.createBufferSource();
    const gain = AC.createGain();
    gain.gain.value = volume;
    source.buffer = buffer;
    source.connect(gain);
    gain.connect(AC.destination);
    source.start();
  } catch (error) {}
}

function setSoundEnabled(value) {
  soundEnabled = value;
}
