// -----------------------------------------------------------------------------
// Dashboard widget (SDK v0.14+, Gladys 5.1+): the gardens of the account and
// whether each one is connected to the LetPot cloud, with a refresh button.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'widgets' });

export const GARDENS_WIDGET = 'gardens_status';
const ACTION_REFRESH = 'refresh';

const ONLINE = { en: 'Online', fr: 'En ligne', de: 'Online', es: 'En línea' };
const OFFLINE = { en: 'Offline', fr: 'Hors ligne', de: 'Offline', es: 'Sin conexión' };
const NONE = {
  en: 'No garden yet. Set your LetPot account up in the integration.',
  fr: "Aucun jardin pour l'instant. Configurez votre compte LetPot dans l'intégration.",
  de: 'Noch kein Garten. Richte dein LetPot-Konto in der Integration ein.',
  es: 'Aún no hay jardines. Configura tu cuenta LetPot en la integración.',
};

// A status component holds 10 rows at most.
const MAX_ROWS = 10;

export const WIDGETS = {
  [GARDENS_WIDGET]: {
    async get(gladys, { service }) {
      logger.debug(`onWidgetGet <- ${GARDENS_WIDGET}`);
      const gardens = service.list();
      const components =
        gardens.length === 0
          ? [{ type: 'text', text: NONE }]
          : [
              {
                type: 'status',
                items: gardens.slice(0, MAX_ROWS).map((garden) => ({
                  label: garden.name.slice(0, 24),
                  icon: 'droplet',
                  value: garden.online ? ONLINE : OFFLINE,
                  color: garden.online ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.DANGER,
                })),
              },
            ];
      components.push({
        type: 'button',
        label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: ACTION_REFRESH, params: {} },
      });
      return { ttl_seconds: 300, components };
    },

    async action(gladys, { actionKey, service, config }) {
      logger.info(`onWidgetAction <- ${GARDENS_WIDGET}.${actionKey}`);
      if (actionKey !== ACTION_REFRESH) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      const gardens = await service.refresh(gladys, config, { emitEvents: false });
      return {
        en: `${gardens.length} garden(s) read.`,
        fr: `${gardens.length} jardin(s) lu(s).`,
        de: `${gardens.length} Garten/Gärten gelesen.`,
        es: `${gardens.length} jardín(es) leído(s).`,
      };
    },
  },
};

/** Ask the core to re-pull every widget now (fire-and-forget, rate-limited). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
