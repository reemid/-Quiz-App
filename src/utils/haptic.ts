// Haptic feedback utility for mobile devices
// Only works on mobile browsers that support Vibration API

export const vibrate = (pattern: number | number[] = 200) => {
  if ('vibrate' in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch (error) {
      // Vibration not supported or error - fail silently
      console.log('Vibration not supported');
    }
  }
};

export const vibrateSuccess = () => {
  vibrate([100, 50, 100]); // short-short pattern for success
};

export const vibrateError = () => {
  vibrate([200, 100, 200]); // longer pattern for error
};

export const vibrateClick = () => {
  vibrate(50); // quick tap for clicks
};

