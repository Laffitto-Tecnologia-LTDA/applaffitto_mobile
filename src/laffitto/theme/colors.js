/* eslint-disable @typescript-eslint/no-require-imports */
/**
 * Paleta Laffitto sobre os tokens do Upstream (re-tema por tokens, D24).
 *
 * O acento do app é a escala `iris`. Os passos de ação (700 a 900) passam a usar
 * o primário do painel web Laffitto: hsl(243.4 75.4% 58.6%) = #4F46E5. O modo
 * escuro do Upstream já usa um iris equivalente e fica como está.
 */
const radixLight = require('../../theme/colors/light');

module.exports = {
  iris: {
    ...radixLight.iris,
    700: 'hsl(243.4, 75.4%, 58.6%)',
    800: 'hsl(243.7, 75.4%, 52.0%)',
    900: 'hsl(244.0, 55.0%, 42.0%)',
  },
};
