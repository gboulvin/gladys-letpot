// -----------------------------------------------------------------------------
// Entry point of the LetPot integration for Gladys.
//
// Bootstrap only: src/app.js registers the handlers BEFORE connect(); the LetPot logic
// lives in src/. The SDK reads GLADYS_HOST_API_URL, GLADYS_INTEGRATION_TOKEN
// and GLADYS_INTEGRATION_SELECTOR from the environment.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { registerHandlers } from './src/app.js';

const gladys = new GladysIntegration();
registerHandlers(gladys);

logger.info('Starting the LetPot integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
