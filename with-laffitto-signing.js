/**
 * Camada Laffitto: assina o build release Android com a upload key herdada do
 * app Flutter (docs/adr/0001), sem gravar segredos no repositório nem no gradle gerado.
 *
 * O Gradle lê, no momento do build:
 *   LAFFITTO_KEYSTORE        caminho do .keystore/.jks
 *   LAFFITTO_KEY_PROPERTIES  arquivo com storePassword, keyPassword e keyAlias
 * Sem essas variáveis, o release continua assinado com a chave debug (padrão do Expo).
 */
const { withAppBuildGradle, createRunOncePlugin } = require('@expo/config-plugins');

const MARKER = '// laffitto-signing';

const SIGNING_CONFIG = `
        ${MARKER}
        release {
            def laffittoKeystore = System.getenv('LAFFITTO_KEYSTORE')
            def laffittoPropsFile = System.getenv('LAFFITTO_KEY_PROPERTIES')
            if (laffittoKeystore && laffittoPropsFile) {
                def laffittoProps = new Properties()
                file(laffittoPropsFile).withInputStream { laffittoProps.load(it) }
                storeFile file(laffittoKeystore)
                storePassword laffittoProps.getProperty('storePassword')
                keyAlias laffittoProps.getProperty('keyAlias')
                keyPassword laffittoProps.getProperty('keyPassword')
            }
        }`;

function withLaffittoSigning(config) {
  return withAppBuildGradle(config, cfg => {
    let gradle = cfg.modResults.contents;
    if (gradle.includes(MARKER)) return cfg;

    const signingAnchor = /signingConfigs\s*\{/;
    if (!signingAnchor.test(gradle)) {
      throw new Error('with-laffitto-signing: bloco signingConfigs não encontrado no app/build.gradle');
    }
    gradle = gradle.replace(signingAnchor, match => `${match}${SIGNING_CONFIG}`);

    // No bloco buildTypes.release, troca a assinatura debug pela release quando configurada.
    const releaseBuildType = /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig signingConfigs\.debug/;
    if (!releaseBuildType.test(gradle)) {
      throw new Error('with-laffitto-signing: buildTypes.release sem signingConfig debug');
    }
    gradle = gradle.replace(
      releaseBuildType,
      `$1signingConfig (System.getenv('LAFFITTO_KEYSTORE') ? signingConfigs.release : signingConfigs.debug)`,
    );

    cfg.modResults.contents = gradle;
    return cfg;
  });
}

module.exports = createRunOncePlugin(withLaffittoSigning, 'with-laffitto-signing', '1.0.0');
