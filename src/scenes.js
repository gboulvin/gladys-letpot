// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and registered by
// index.js. Scene TRIGGERS are fired by src/gardens.js.
//
// A scene action never fires a scene event itself (a scene bound to the event
// would loop): the refresh below publishes states but leaves the
// online/offline events to the regular poll.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the LetPot cloud now, outputs: how many gardens exist and are online.
  async refresh_gardens(gladys, { service, config }) {
    logger.info('Scene action refresh_gardens');
    const gardens = await service.refresh(gladys, config, { emitEvents: false });
    return {
      gardens: gardens.length,
      online: gardens.filter((garden) => garden.online).length,
    };
  },
};
