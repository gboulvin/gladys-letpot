import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLetPotClient, LetPotAuthError, LetPotConnectionError } from '../src/letpot.js';
import { GARDEN, createFakeFetch } from './helpers.js';

const credentials = { email: 'a@b.c', password: 'secret' };

test('listGardens logs in then maps the devices', async () => {
  const { fetchImpl, calls } = createFakeFetch({ devices: [GARDEN, { nope: 1 }] });
  const gardens = await createLetPotClient({ fetchImpl }).listGardens(credentials);
  assert.deepEqual(gardens, [
    { serial: 'LPH21ABC123', name: 'Kitchen', model: 'LPH21', online: true },
  ]);
  assert.equal(calls[0].init.body.get('email'), 'a@b.c');
  assert.equal(calls[1].init.headers.Authorization, 'tok');
  assert.equal(calls[1].init.headers.uid, '42');
});

test('the session is reused, and renewed once after a 401', async () => {
  const { fetchImpl, calls } = createFakeFetch({ devices: [GARDEN], devicesStatuses: [200, 401] });
  const client = createLetPotClient({ fetchImpl });
  await client.listGardens(credentials);
  await client.listGardens(credentials);
  assert.deepEqual(
    calls.map((c) => c.path.split('/').pop()),
    ['login', 'devices', 'devices', 'login', 'devices'],
  );
});

test('refused credentials raise LetPotAuthError', async () => {
  const { fetchImpl } = createFakeFetch({ loginStatus: 403 });
  await assert.rejects(
    createLetPotClient({ fetchImpl }).checkCredentials(credentials),
    LetPotAuthError,
  );
});

test('a network failure raises LetPotConnectionError', async () => {
  const fetchImpl = async () => {
    throw new Error('offline');
  };
  await assert.rejects(
    createLetPotClient({ fetchImpl }).listGardens(credentials),
    LetPotConnectionError,
  );
});
