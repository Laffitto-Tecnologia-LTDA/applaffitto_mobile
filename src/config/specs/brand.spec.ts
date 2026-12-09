import { brand, chatwootHost, chatwootWebSocketUrl } from '@/config/brand';
import { getVoiceCallProvider } from '@/utils/inboxUtils';
import type { Inbox } from '@/types/Inbox';

describe('brand (App Staff Laffitto)', () => {
  it('aponta para a instância Chatwoot fixa da Laffitto', () => {
    expect(brand.chatwootUrl).toBe('https://chat.letsbroker.pro/');
    expect(chatwootHost).toBe('chat.letsbroker.pro');
    expect(chatwootWebSocketUrl).toBe('wss://chat.letsbroker.pro/cable');
  });

  it('herda o package do app Flutter com versionCode acima do último publicado (5)', () => {
    expect(brand.androidPackage).toBe('pro.laffitto.staff');
    expect(brand.androidVersionCode).toBeGreaterThan(5);
  });

  it('abre em pt-BR', () => {
    expect(brand.defaultLocale).toBe('pt_BR');
  });

  it('desliga os recursos do Upstream fora do escopo (D7)', () => {
    expect(brand.features).toEqual({
      calls: false,
      copilot: false,
      samlSso: false,
      supportWidget: false,
    });
  });

  it('não oferece chamada nem em caixa de voz habilitada', () => {
    const voiceInbox = {
      id: 1,
      avatarUrl: '',
      channelId: 1,
      name: 'WhatsApp',
      channelType: 'Channel::Whatsapp',
      phoneNumber: '',
      medium: '',
      voiceEnabled: true,
    } as Inbox;
    expect(getVoiceCallProvider(voiceInbox)).toBeNull();
  });
});
