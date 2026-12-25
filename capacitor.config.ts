import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'id.sppg.dapurmbg.simulator',
  appName: 'SPPG Simulator: Dapur MBG',
  webDir: 'dist',
  backgroundColor: '#0c1524',
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    StatusBar: {
      overlaysWebView: true,
      style: 'DARK',
    },
  },
};

export default config;
