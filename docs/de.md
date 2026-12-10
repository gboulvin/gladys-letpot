# LetPot

LetPot-Hydrokulturgärten: Verbindungsstatus und Hinweise über die LetPot-Cloud.

## Installation

1. Öffne in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suche nach **LetPot** und klicke auf **Installieren**.
3. Warte, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Öffne den Tab **Konfiguration**, gib E-Mail und Passwort deines LetPot-App-Kontos ein und speichere. Die Schaltfläche **Verbindung testen** prüft sie. Das Aktualisierungsintervall (60 bis 3600 s, standardmäßig 300) legt fest, wie oft die LetPot-Cloud gelesen wird. Der Zugriff erfolgt **nur über die Cloud**: Die Zugangsdaten werden ausschließlich an die LetPot-Cloud gesendet.

## Verwendung

Starte in Gladys eine Suche: Jeder Garten deines Kontos wird als Gerät mit der Funktion **Cloud-Verbindung** gefunden (100 = online, 0 = offline). Füge ihn deinen Dashboards und Szenen hinzu.

## Szenen und Dashboards

- **Auslöser**: _Garten wieder online_ und _Garten offline_, mit Gartenfilter und dem Gartennamen als Variable.
- **Aktion**: _Gärten aktualisieren_ liest die LetPot-Cloud und gibt die Anzahl der gefundenen und der Online-Gärten zurück.
- **Widget**: _LetPot-Gärten_ zeigt den Status jedes Gartens und eine Aktualisieren-Schaltfläche.

## Einschränkungen

Beleuchtung, Pumpe, Wachstumsmodus und Wasserstand sind noch nicht verfügbar: LetPot stellt sie nur über ein binäres MQTT-Protokoll bereit, das eine MQTT-Client-Bibliothek benötigt, die diese Integration nicht mitbringt. Die verwendete Cloud-API ist nicht offiziell und kann sich ändern.

## Hilfe

Eine Frage oder ein Problem? Frage im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffne ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-letpot/issues).
