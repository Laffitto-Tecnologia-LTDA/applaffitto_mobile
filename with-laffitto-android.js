/**
 * Camada Laffitto (docs/adr/0004): ajustes Android que não cabem no app.config.ts.
 *
 * Chamadas de voz estão desligadas no App Staff (D7). O módulo `chatwoot-calls`
 * continua compilado (o JS o carrega como opcional), mas os componentes Android dele
 * são removidos do manifesto final. Assim o app não declara serviço em primeiro plano
 * de microfone, full-screen intent nem gerenciamento de chamadas, que exigem
 * declarações específicas no Google Play. O push FCM volta a ser tratado pelo
 * serviço padrão do @react-native-firebase.
 */
const { withAndroidManifest, createRunOncePlugin } = require('@expo/config-plugins');

const CALL_PACKAGE = 'com.chatwoot.calls';
const REMOVED_COMPONENTS = {
  service: ['CallMessagingService', 'OngoingCallService', 'CallSessionService'],
  activity: ['CallAnswerActivity', 'IncomingCallActivity'],
  receiver: ['CallActionReceiver'],
};
const REMOVED_PERMISSIONS = [
  'android.permission.USE_FULL_SCREEN_INTENT',
  'android.permission.FOREGROUND_SERVICE_MICROPHONE',
  'android.permission.MANAGE_OWN_CALLS',
];

function ensureToolsNamespace(manifest) {
  manifest.$ = manifest.$ || {};
  manifest.$['xmlns:tools'] = 'http://schemas.android.com/tools';
}

function upsertRemoval(list, name) {
  const existing = list.find(item => item.$['android:name'] === name);
  if (existing) {
    existing.$['tools:node'] = 'remove';
    return;
  }
  list.push({ $: { 'android:name': name, 'tools:node': 'remove' } });
}

function withLaffittoAndroid(config) {
  return withAndroidManifest(config, cfg => {
    const manifest = cfg.modResults.manifest;
    ensureToolsNamespace(manifest);

    manifest['uses-permission'] = manifest['uses-permission'] || [];
    REMOVED_PERMISSIONS.forEach(permission =>
      upsertRemoval(manifest['uses-permission'], permission),
    );

    const application = manifest.application[0];
    Object.entries(REMOVED_COMPONENTS).forEach(([tag, names]) => {
      application[tag] = application[tag] || [];
      names.forEach(name => upsertRemoval(application[tag], `${CALL_PACKAGE}.${name}`));
    });

    return cfg;
  });
}

module.exports = createRunOncePlugin(withLaffittoAndroid, 'with-laffitto-android', '1.0.0');
