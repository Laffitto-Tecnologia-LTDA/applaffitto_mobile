import { createCoreApi, CoreApiError } from '../coreApi';

const jsonResponse = (status: number, body: unknown) =>
  ({ ok: status >= 200 && status < 300, status, json: async () => body }) as Response;

describe('coreApi', () => {
  it('envia o login com cookies e JSON para o Core', async () => {
    const fetchMock = jest.fn().mockResolvedValue(jsonResponse(200, { success: true }));
    const api = createCoreApi('https://core.test/api/', fetchMock);

    await api.login('a@b.com', 'segredo');

    expect(fetchMock).toHaveBeenCalledWith('https://core.test/api/auth/login', {
      method: 'POST',
      credentials: 'include',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'a@b.com', password: 'segredo' }),
    });
  });

  it('troca de tenant com tenant_id', async () => {
    const fetchMock = jest.fn().mockResolvedValue(jsonResponse(200, { ok: true }));
    await createCoreApi('https://core.test/api', fetchMock).switchTenant('t2');
    const [, init] = fetchMock.mock.calls[0];
    expect(JSON.parse(init.body)).toEqual({ tenant_id: 't2' });
  });

  it('converte erro do Core em CoreApiError com status e code', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValue(
        jsonResponse(403, { error: 'Acesso negado', code: 'chatwoot_sso_forbidden' }),
      );
    const error = await createCoreApi('https://core.test/api', fetchMock)
      .chatwootSession()
      .catch(e => e);

    expect(error).toBeInstanceOf(CoreApiError);
    expect(error.status).toBe(403);
    expect(error.isConversationsForbidden).toBe(true);
  });

  it('falha de rede vira status 0', async () => {
    const fetchMock = jest.fn().mockRejectedValue(new TypeError('Network request failed'));
    const error = await createCoreApi('https://core.test/api', fetchMock)
      .tenantsMine()
      .catch(e => e);
    expect(error).toBeInstanceOf(CoreApiError);
    expect(error.status).toBe(0);
  });
});
