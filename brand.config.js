/**
 * Camada Laffitto: única fonte de marca, endereços e flags do App Staff (docs/adr/0004).
 *
 * CommonJS puro porque é lido pelo `app.config.ts` (Node) e pelo app (via
 * `src/config/brand.ts`). Não importar nada de React Native aqui.
 */
const brand = Object.freeze({
  appName: 'Laffitto',
  /** Package Android herdado do app Flutter (docs/adr/0001). */
  androidPackage: 'pro.laffitto.staff',
  iosBundleIdentifier: 'pro.laffitto.staff',
  scheme: 'laffitto',
  /** Versão de loja; o Flutter publicou até 1.0.0 (versionCode 5). */
  version: '2.0.0',
  androidVersionCode: 6,

  /** Instância Chatwoot fixa (D12): não há tela de URL no app. */
  chatwootUrl: 'https://chat.letsbroker.pro/',
  /** Core Laffitto: login, tenants e funcionalidades da plataforma. */
  coreApiUrl: 'https://laffitto.pro/api',
  helpUrl: 'https://laffitto.pro',

  defaultLocale: 'pt_BR',

  /** Recursos do Upstream desligados no App Staff (D7). */
  features: Object.freeze({
    calls: false,
    copilot: false,
    samlSso: false,
    supportWidget: false,
  }),
});

module.exports = { brand };
