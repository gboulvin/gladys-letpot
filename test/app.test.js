import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { registerHandlers } from '../src/app.js';
import { createLetPotClient } from '../src/letpot.js';
import { createGardenService } from '../src/gardens.js';
import { GARDEN, createFakeFetch } from './helpers.js';

test('a Gladys error right after the connection does not stop the integration', async () => {
  const gladys = createFakeGladys({ config: { email: 'me@example.com', password: 'pw' } });
  const fake = createFakeFetch({ devices: [GARDEN] });
  const client = createLetPotClient({ fetchImpl: fake.fetchImpl });
  registerHandlers(gladys, { client, service: createGardenService({ client }) });

  // The SDK reads the configuration once itself, then the listener reads it
  // again: that second read is refused.
  const read = gladys.getConfig.bind(gladys);
  let reads = 0;
  gladys.getConfig = async () => {
    reads += 1;
    if (reads > 1) throw new Error('GET /config failed (503)');
    return read();
  };

  await gladys.connect();
  assert.equal(reads, 2);
  // The configuration the SDK already held is used: the gardens are published.
  assert.equal(gladys.fake.discoveredDevices.length, 1);
});
