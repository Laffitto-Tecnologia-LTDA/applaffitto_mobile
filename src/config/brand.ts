/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Acesso tipado à marca do App Staff. Os valores ficam em `brand.config.js` (raiz),
 * compartilhado com o `app.config.ts`.
 */
export type Brand = {
  appName: string;
  androidPackage: string;
  iosBundleIdentifier: string;
  scheme: string;
  version: string;
  androidVersionCode: number;
  chatwootUrl: string;
  coreApiUrl: string;
  helpUrl: string;
  defaultLocale: string;
  features: {
    calls: boolean;
    copilot: boolean;
    samlSso: boolean;
    supportWidget: boolean;
  };
};

export const brand: Brand = require('../../brand.config').brand;

// Regex em vez de `new URL().host`: o URL do React Native não implementa `host`.
export const chatwootHost = brand.chatwootUrl.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
export const chatwootWebSocketUrl = `wss://${chatwootHost}/cable`;

export default brand;
