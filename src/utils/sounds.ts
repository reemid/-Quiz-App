// Sound effects utility
// Using Web Audio API to generate sounds programmatically
// TODO: maybe add actual audio files later for better quality?

export const playSound = (type: 'correct' | 'wrong' | 'timeup' | 'click' | 'success') => {
  // Check if sounds are enabled in settings
  const soundsEnabled = localStorage.getItem('soundsEnabled') !== 'false';
  if (!soundsEnabled) return;

  // Create audio context for Web Audio API
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  // Different frequencies for different sounds
  // Tuned these by ear, feel free to adjust
  const frequencies: Record<string, { freq: number; duration: number; type: OscillatorType }> = {
    correct: { freq: 800, duration: 0.2, type: 'sine' }, // higher pitch = happy
    wrong: { freq: 300, duration: 0.3, type: 'sawtooth' }, // lower pitch = sad
    timeup: { freq: 400, duration: 0.5, type: 'square' },
    click: { freq: 600, duration: 0.1, type: 'sine' },
    success: { freq: 1000, duration: 0.3, type: 'sine' }, // highest for celebration
  };

  const config = frequencies[type];
  oscillator.frequency.value = config.freq;
  oscillator.type = config.type;

  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + config.duration);

  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + config.duration);
};

export const toggleSounds = (enabled: boolean) => {
  localStorage.setItem('soundsEnabled', enabled.toString());
};

export const isSoundsEnabled = (): boolean => {
  return localStorage.getItem('soundsEnabled') !== 'false';
};

