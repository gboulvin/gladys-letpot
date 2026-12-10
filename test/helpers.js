// Fake LetPot cloud: a `fetch` replacement, no network.
export function createFakeFetch({ devices = [], loginStatus = 200, devicesStatuses = [] } = {}) {
  const calls = [];
  const state = { devices, devicesStatuses: [...devicesStatuses] };
  const fetchImpl = async (url, init = {}) => {
    const path = new URL(url).pathname;
    calls.push({ path, init });
    if (path.endsWith('/auth/login')) {
      const ok = loginStatus === 200;
      return new Response(
        JSON.stringify(ok ? { ok: true, data: { token: { token: 'tok' }, user_id: 42 } } : {}),
        { status: loginStatus },
      );
    }
    const status = state.devicesStatuses.shift() ?? 200;
    return new Response(JSON.stringify({ ok: true, data: state.devices }), { status });
  };
  return { fetchImpl, calls, state };
}

export const GARDEN = { sn: 'LPH21ABC123', name: 'Kitchen', dev_type: 'LPH21', is_online: true };
