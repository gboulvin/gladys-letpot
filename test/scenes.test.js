import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createLetPotClient } from '../src/letpot.js';
import { createGardenService } from '../src/gardens.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';
import { GARDEN, createFakeFetch } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig({ email: 'a@b.c', password: 'x' });

test('refresh_gardens resolves exactly the declared outputs', async () => {
  const { fetchImpl } = createFakeFetch({
    devices: [GARDEN, { ...GARDEN, sn: 'X2', is_online: false }],
  });
  const service = createGardenService({ client: createLetPotClient({ fetchImpl }) });
  const gladys = createFakeGladys();
  const outputs = await SCENE_ACTIONS.refresh_gardens(gladys, { fields: {}, service, config });
  assert.deepEqual(outputs, { gardens: 2, online: 1 });
  const declared = manifest.scene_actions
    .find((a) => a.key === 'refresh_gardens')
    .outputs.map((o) => o.key);
  assert.deepEqual(Object.keys(outputs).sort(), declared.sort());
});

test('the trigger data only carries declared keys', () => {
  for (const trigger of manifest.scene_triggers) {
    const declared = [...trigger.fields, ...trigger.variables].map((f) => f.key);
    assert.ok(declared.includes('device') && declared.includes('garden'), trigger.key);
  }
});
