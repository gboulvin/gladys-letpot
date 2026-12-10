// -----------------------------------------------------------------------------
// Entry point of the LetPot integration for Gladys.
//
// SDK wiring only: handlers are registered BEFORE connect(); the LetPot logic
// lives in src/. The SDK reads GLADYS_HOST_API_URL, GLADYS_INTEGRATION_TOKEN
// and GLADYS_INTEGRATION_SELECTOR from the environment.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { hasCredentials, normalizeConfig } from './src/config.js';
import { createLetPotClient, LetPotAuthError } from './src/letpot.js';
import { createGardenService, MissingCredentialsError } from './src/gardens.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();
const client = createLetPotClient();
const service = createGardenService({ client });

let config = normalizeConfig();

const MESSAGES = {
  missing: {
    en: 'Enter your LetPot email and password in the configuration.',
    fr: 'Saisissez votre e-mail et votre mot de passe LetPot dans la configuration.',
    de: 'Gib deine LetPot-E-Mail und dein Passwort in der Konfiguration ein.',
    es: 'Introduce tu correo y contraseña de LetPot en la configuración.',
  },
  auth: {
    en: 'LetPot refused the email or password.',
    fr: "LetPot a refusé l'e-mail ou le mot de passe.",
    de: 'LetPot hat E-Mail oder Passwort abgelehnt.',
    es: 'LetPot rechazó el correo o la contraseña.',
  },
  unreachable: {
    en: 'The LetPot cloud is unreachable, check the integration logs.',
    fr: "Le cloud LetPot est injoignable, consultez les logs de l'intégration.",
    de: 'Die LetPot-Cloud ist nicht erreichbar, prüfe die Logs der Integration.',
    es: 'La nube de LetPot no responde, consulta los registros de la integración.',
  },
};

function messageFor(err) {
  if (err instanceof MissingCredentialsError) return MESSAGES.missing;
  if (err instanceof LetPotAuthError) return MESSAGES.auth;
  return MESSAGES.unreachable;
}

// Read the cloud and report the application-level status in Gladys.
async function sync() {
  try {
    await service.refresh(gladys, config);
    await gladys.setConnectionStatus(true);
  } catch (err) {
    logger.error(`LetPot read failed: ${err.message}`);
    await gladys.setConnectionStatus(false, messageFor(err)).catch(() => {});
    throw err;
  }
}

gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> reading the LetPot gardens');
  await sync();
  await gladys.publishDiscoveredDevices(service.buildDiscoveredDevices(gladys));
});

// The gardens are read-only: nothing to command.
gladys.onSetValue(async (device, feature) => {
  throw new Error(`${feature.external_id} is read-only`);
});

gladys.onPoll(async () => {
  try {
    if (await service.pollIfDue(gladys, config)) {
      await gladys.setConnectionStatus(true);
      refreshWidgets(gladys);
    }
  } catch (err) {
    await gladys.setConnectionStatus(false, messageFor(err)).catch(() => {});
    throw err;
  }
});

// Manifest action: "Test the connection" button of the Configuration screen.
gladys.onAction('test_connection', async () => {
  if (!hasCredentials(config)) {
    return MESSAGES.missing;
  }
  try {
    const gardens = await service.refresh(gladys, config, { emitEvents: false });
    return {
      en: `Connected: ${gardens.length} garden(s) found.`,
      fr: `Connecté : ${gardens.length} jardin(s) trouvé(s).`,
      de: `Verbunden: ${gardens.length} Garten/Gärten gefunden.`,
      es: `Conectado: ${gardens.length} jardín(es) encontrado(s).`,
    };
  } catch (err) {
    return messageFor(err);
  }
});

for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, service, config }));
}

for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, service, config }));
  if (typeof widget.action === 'function') {
    gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
      widget.action(gladys, { actionKey, params, settings, service, config }),
    );
  }
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  service.reset();
  try {
    await sync();
    await gladys.publishDiscoveredDevices(service.buildDiscoveredDevices(gladys));
  } catch {
    // Already logged and reported by sync().
  }
  refreshWidgets(gladys);
});

gladys.on('connected', async () => {
  config = normalizeConfig(await gladys.getConfig());
  try {
    await sync();
    await gladys.publishDiscoveredDevices(service.buildDiscoveredDevices(gladys));
  } catch {
    // Already logged and reported by sync(): the next poll retries.
  }
  refreshWidgets(gladys);
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the LetPot integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
