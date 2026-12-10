// -----------------------------------------------------------------------------
// Client of the LetPot cloud REST API (the one the LetPot app uses, as
// documented by the open-source python-letpot library).
//
//   POST /auth/login  (form: loginType, email, password, refresh_token)
//   GET  /devices     (headers: Authorization: <token>, uid: <user id>)
//
// The access token only lives in memory. Its expiry format is not documented,
// so instead of tracking it, a 401 triggers one new login.
// Never log the password or the token.
// -----------------------------------------------------------------------------

const BASE_URL = 'https://api.letpot.net/app/';
const TIMEOUT_MS = 15_000;

export class LetPotAuthError extends Error {
  constructor(message = 'LetPot rejected the credentials') {
    super(message);
    this.name = 'LetPotAuthError';
  }
}

export class LetPotConnectionError extends Error {
  constructor(message) {
    super(message);
    this.name = 'LetPotConnectionError';
  }
}

/**
 * @param {{ fetchImpl?: typeof fetch }} [options] fetchImpl lets the tests run
 * without network.
 */
export function createLetPotClient({ fetchImpl = globalThis.fetch } = {}) {
  let session = null; // { token, userId }

  async function call(path, init) {
    let response;
    try {
      response = await fetchImpl(new URL(path, BASE_URL), {
        ...init,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (err) {
      throw new LetPotConnectionError(`LetPot cloud unreachable: ${err.message}`);
    }
    return response;
  }

  async function login({ email, password }) {
    const response = await call('auth/login', {
      method: 'POST',
      body: new URLSearchParams({ loginType: 'EMAIL', email, password, refresh_token: '' }),
    });
    if (response.status === 403 || response.status === 401) {
      throw new LetPotAuthError();
    }
    if (!response.ok) {
      throw new LetPotConnectionError(`LetPot login failed (HTTP ${response.status})`);
    }
    const body = await response.json();
    const token = body?.data?.token?.token;
    const userId = body?.data?.user_id;
    if (body?.ok !== true || !token || userId === undefined) {
      throw new LetPotAuthError(body?.message || 'LetPot login refused');
    }
    session = { token, userId: String(userId) };
  }

  async function fetchDevices() {
    return call('devices', {
      headers: { Authorization: session.token, uid: session.userId },
    });
  }

  return {
    /** Check the credentials: resolves when the login succeeds. */
    async checkCredentials(credentials) {
      session = null;
      await login(credentials);
    },

    /**
     * List the gardens of the account.
     * @returns {Promise<{ serial: string, name: string, model: string, online: boolean }[]>}
     */
    async listGardens(credentials) {
      if (!session) {
        await login(credentials);
      }
      let response = await fetchDevices();
      if (response.status === 401) {
        session = null;
        await login(credentials);
        response = await fetchDevices();
      }
      if (response.status === 401) {
        throw new LetPotAuthError();
      }
      if (!response.ok) {
        throw new LetPotConnectionError(`LetPot device list failed (HTTP ${response.status})`);
      }
      const body = await response.json();
      const list = Array.isArray(body?.data) ? body.data : [];
      return list
        .filter((entry) => typeof entry?.sn === 'string' && entry.sn !== '')
        .map((entry) => ({
          serial: entry.sn,
          name: String(entry.name || entry.sn),
          // The first five characters of the serial are the model (e.g. LPH21).
          model: entry.sn.slice(0, 5),
          online: entry.is_online === true,
        }));
    },
  };
}
