// App Staff Laffitto: a tipografia do painel web (Plus Jakarta Sans) entra nos
// mesmos apelidos de fonte do Upstream ('Inter-*'), para não tocar nas classes
// `font-inter-*` espalhadas pelas telas (docs/adr/0004).
import JakartaRegular from '@/assets/fonts/laffitto/PlusJakartaSans_400Regular.ttf';
import JakartaMedium from '@/assets/fonts/laffitto/PlusJakartaSans_500Medium.ttf';
import JakartaSemiBold from '@/assets/fonts/laffitto/PlusJakartaSans_600SemiBold.ttf';

export const APP_FONTS = {
  'Inter-400-20': JakartaRegular,
  'Inter-420-20': JakartaRegular,
  'Inter-500-24': JakartaMedium,
  'Inter-580-24': JakartaSemiBold,
  'Inter-600-20': JakartaSemiBold,
};
