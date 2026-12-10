import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createLetPotClient } from '../src/letpot.js';
import {
  MissingCredentialsError,
  TRIGGER_OFFLINE,
  TRIGGER_ONLINE,
  createGardenService,
} from '../src/gardens.js';
import { normalizeConfig } from '../src/config.js';
import { GARDEN, createFakeFetch } from './helpers.js';

const config = normalizeConfig({ email: 'a@b.c', password: 'x' });

function setup(devices = [GARDEN]) {
  const fake = createFakeFetch({ devices });
  let clock = 0;
  const service = createGardenService({
    client: createLetPotClient({ fetchImpl: fake.fetchImpl }),
    now: () => clock,
  });
  return { ...fake, service, gladys: createFakeGladys(), tick: (ms) => (clock += ms) };
}

test('Gladys accepts the discovery payload', async () => {
  const { service, gladys } = setup();
  await service.refresh(gladys, config);
  await gladys.publishDiscoveredDevices(service.buildDiscoveredDevices(gladys));
  assert.equal(gladys.fake.discoveredDevices.length, 1);
  const [feature] = gladys.fake.discoveredDevices[0].features;
  for (const key of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
    assert.notEqual(feature[key], undefined, `feature.${key} is mandatory`);
  }
});

test('the external id is built from the serial, not the name', async () => {
  const { service, gladys } = setup();
  await service.refresh(gladys, config);
  const [device] = service.buildDiscoveredDevices(gladys);
  assert.equal(device.external_id, gladys.externalIds('garden', 'LPH21ABC123').device);
});

test('refresh publishes the connection state', async () => {
  const { service, gladys, state } = setup();
  await service.refresh(gladys, config);
  const featureId = gladys.externalIds('garden', GARDEN.sn).feature('online');
  assert.equal(gladys.fake.lastState(featureId), 100);
  state.devices = [{ ...GARDEN, is_online: false }];
  await service.refresh(gladys, config);
  assert.equal(gladys.fake.lastState(featureId), 0);
});

test('a state change fires one trigger, the first read fires none', async () => {
  const { service, gladys, state } = setup();
  await service.refresh(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0);
  state.devices = [{ ...GARDEN, is_online: false }];
  await service.refresh(gladys, config);
  await service.refresh(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, TRIGGER_OFFLINE);
  assert.equal(gladys.fake.sceneEvents[0].data.garden, 'Kitchen');
  state.devices = [GARDEN];
  await service.refresh(gladys, config);
  assert.equal(gladys.fake.sceneEvents.at(-1).key, TRIGGER_ONLINE);
});

test('refresh without events never fires a trigger', async () => {
  const { service, gladys, state } = setup();
  await service.refresh(gladys, config);
  state.devices = [{ ...GARDEN, is_online: false }];
  await service.refresh(gladys, config, { emitEvents: false });
  assert.equal(gladys.fake.sceneEvents.length, 0);
  // The change is still reported by the next regular read.
  await service.refresh(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 1);
});

test('pollIfDue applies the configured interval', async () => {
  const { service, gladys, tick, calls } = setup();
  assert.equal(await service.pollIfDue(gladys, config), true);
  tick(60_000);
  assert.equal(await service.pollIfDue(gladys, config), false);
  tick(250_000);
  assert.equal(await service.pollIfDue(gladys, config), true);
  assert.equal(calls.filter((c) => c.path.endsWith('/devices')).length, 2);
});

test('refresh without credentials is refused', async () => {
  const { service, gladys } = setup();
  await assert.rejects(service.refresh(gladys, normalizeConfig()), MissingCredentialsError);
});
