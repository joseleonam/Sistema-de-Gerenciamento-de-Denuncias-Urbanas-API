const REQUEST_TIMEOUT_MS = 15000;

export async function apiRequest(path, { method = 'GET', body } = {}) {
  const configuredUrl = process.env.EXPO_PUBLIC_API_URL;
  if (!configuredUrl) {
    throw new Error(
      'API não configurada. Defina EXPO_PUBLIC_API_URL no arquivo .env.local.'
    );
  }

  const baseUrl = configuredUrl.trim().replace(/\/+$/, '');
  if (!baseUrl) {
    throw new Error(
      'API não configurada. Defina EXPO_PUBLIC_API_URL no arquivo .env.local.'
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const responseText = await response.text();
    let data = null;
    if (responseText) {
      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error(
          `A API retornou uma resposta inválida (HTTP ${response.status}).`
        );
      }
    }

    if (!response.ok) {
      throw new Error(
        data?.erro || data?.mensagem || `Falha na API (HTTP ${response.status}).`
      );
    }

    if (data === null) {
      throw new Error('A API retornou uma resposta vazia.');
    }

    return data;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('A API demorou para responder. Tente novamente.');
    }
    if (error instanceof TypeError) {
      throw new Error(
        'Não foi possível conectar à API. Verifique a URL, a rede e se o servidor está ativo.'
      );
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
