# LetPot

LetPot hydroponic gardens: connection status and alerts via the LetPot cloud.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **LetPot** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab and enter the email and password of your LetPot app account, then save. The **Test the connection** button checks them. The refresh interval (60 to 3600 s, 300 by default) sets how often the LetPot cloud is read. Access is **cloud only**: the credentials are sent to the LetPot cloud and nowhere else.

## Usage

Run a scan in Gladys: each garden of your account is found as a device with a **Cloud connection** feature (100 = online, 0 = offline). Add it to your dashboards and scenes.

## Scenes and dashboards

- **Triggers**: _Garden back online_ and _Garden offline_, with a garden filter and the garden name as a variable.
- **Action**: _Refresh the gardens_ reads the LetPot cloud and returns the number of gardens found and online.
- **Widget**: _LetPot gardens_ shows the status of each garden and a refresh button.

## Limits

Lighting, pump, growth mode and water level are not available yet: LetPot only exposes them through a binary MQTT protocol that needs an MQTT client library, which this integration does not bundle. The cloud API used is not official and may change.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-letpot/issues).
