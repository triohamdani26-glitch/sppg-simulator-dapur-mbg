import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

class HapticsHelper {
  enabled = true;

  async tap() {
    if (!this.enabled) return;
    if (Capacitor.isNativePlatform()) {
      try { await Haptics.impact({ style: ImpactStyle.Light }); } catch { /* ignore */ }
    } else if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(12); } catch { /* ignore */ }
    }
  }

  async medium() {
    if (!this.enabled) return;
    if (Capacitor.isNativePlatform()) {
      try { await Haptics.impact({ style: ImpactStyle.Medium }); } catch { /* ignore */ }
    } else if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(25); } catch { /* ignore */ }
    }
  }
}

export const haptics = new HapticsHelper();
