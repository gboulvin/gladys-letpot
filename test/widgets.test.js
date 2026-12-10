import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createLetPotClient } from '../src/letpot.js';
import { createGardenService } from '../src/gardens.js';
import { GARDENS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { GARDEN, createFakeFetch } from './helpers.js';

const config = normalizeConfig({ email: 'a@b.c', password: 'x' });
const widget = WIDGETS[GARDENS_WIDGET];

function setup(devices) {
  const { fetchImpl } = createFakeFetch({ devices });
  return {
    service: createGardenService({ client: createLetPotClient({ fetchImpl }) }),
    gladys: createFakeGladys(),
  };
}

test('the widget is valid with and without gardens', async () => {
  const { service, gladys } = setup([
    GARDEN,
    { ...GARDEN, sn: 'X2', name: 'Balcony', is_online: false },
  ]);
  const empty = await widget.get(gladys, { settings: {}, service, config });
  assert.deepEqual(validateWidgetContent(empty), []);
  await service.refresh(gladys, config);
  const content = await widget.get(gladys, { settings: {}, service, config });
  assert.deepEqual(validateWidgetContent(content), []);
  const status = content.components.find((c) => c.type === 'status');
  assert.deepEqual(
    status.items.map((i) => i.color),
    ['success', 'danger'],
  );
});

test('the refresh button reads the cloud', async () => {
  const { service, gladys } = setup([GARDEN]);
  const toast = await widget.action(gladys, { actionKey: 'refresh', service, config });
  assert.match(toast.en, /1 garden/);
  assert.equal(service.list().length, 1);
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', service, config }));
});

test('refreshWidgets does not throw', () => {
  refreshWidgets(createFakeGladys());
});
