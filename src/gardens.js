// -----------------------------------------------------------------------------
// Gardens: the LetPot devices of the account, read from the cloud.
//
// One Gladys device per garden, with one feature: its cloud connection
// (100 = online, 0 = offline). The state changes fire the `garden_online` /
// `garden_offline` scene triggers.
//
// Not covered: lighting, pump and growth-mode control and the water level.
// LetPot only exposes them over a binary MQTT protocol (broker.letpot.net)
// that needs an MQTT client library: this integration has the SDK as its only
// runtime dependency, see the documentation.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { hasCredentials } from './config.js';

const logger = createLogger({ name: 'gardens' });

export const DEVICE_TYPE = 'garden';
export const FEATURE_ONLINE = 'online';
export const TRIGGER_ONLINE = 'garden_online';
export const TRIGGER_OFFLINE = 'garden_offline';
export const ONLINE_VALUE = 100;
export const OFFLINE_VALUE = 0;

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 300 s interval does not slip to 360 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

export class MissingCredentialsError extends Error {
  constructor() {
    super('LetPot email or password is not configured');
    this.name = 'MissingCredentialsError';
  }
}

export function buildDevice(gladys, garden) {
  const ids = gladys.externalIds(DEVICE_TYPE, garden.serial);
  return {
    name: garden.name,
    external_id: ids.device,
    features: [
      {
        name: 'Cloud connection',
        external_id: ids.feature(FEATURE_ONLINE),
        category: DEVICE_FEATURE_CATEGORIES.SIGNAL,
        type: DEVICE_FEATURE_TYPES.SIGNAL.QUALITY,
        // 0 = offline, 100 = online.
        min: 0,
        max: 100,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
    ],
    // Gladys polls once a minute at most; the config interval is applied by
    // skipping polls (see pollIfDue).
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
  };
}

/**
 * @param {{ client: ReturnType<typeof import('./letpot.js').createLetPotClient>, now?: () => number }} deps
 */
export function createGardenService({ client, now = Date.now }) {
  let gardens = [];
  let lastRefresh;
  // serial -> last online state that was reported by an event-emitting read.
  const known = new Map();

  async function refresh(gladys, config, { emitEvents = true } = {}) {
    if (!hasCredentials(config)) {
      throw new MissingCredentialsError();
    }
    gardens = await client.listGardens({ email: config.email, password: config.password });
    lastRefresh = now();
    for (const garden of gardens) {
      const ids = gladys.externalIds(DEVICE_TYPE, garden.serial);
      await gladys.publishState(
        ids.feature(FEATURE_ONLINE),
        garden.online ? ONLINE_VALUE : OFFLINE_VALUE,
      );
      if (!emitEvents) {
        continue;
      }
      const before = known.get(garden.serial);
      known.set(garden.serial, garden.online);
      if (before !== undefined && before !== garden.online) {
        // Only the trigger `fields`/`variables` keys survive in the data.
        await gladys.publishSceneEvent(garden.online ? TRIGGER_ONLINE : TRIGGER_OFFLINE, {
          device: ids.device,
          garden: garden.name,
        });
      }
    }
    logger.info(`Read ${gardens.length} garden(s) from the LetPot cloud`);
    return gardens;
  }

  return {
    list: () => gardens,
    refresh,

    buildDiscoveredDevices: (gladys) => gardens.map((garden) => buildDevice(gladys, garden)),

    /** Read the cloud when the configured interval elapsed. Resolves true if it did. */
    async pollIfDue(gladys, config) {
      if (
        lastRefresh !== undefined &&
        now() - lastRefresh < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
      ) {
        return false;
      }
      await refresh(gladys, config);
      return true;
    },

    /** Forget everything (credentials changed). */
    reset() {
      gardens = [];
      lastRefresh = undefined;
      known.clear();
    },
  };
}
