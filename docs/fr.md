# LetPot

Jardins hydroponiques LetPot : état de connexion et alertes via le cloud LetPot.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis la boutique des intégrations externes.
2. Cherchez **LetPot** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

Ouvrez l'onglet **Configuration**, saisissez l'e-mail et le mot de passe de votre compte de l'application LetPot, puis enregistrez. Le bouton **Tester la connexion** les vérifie. L'intervalle de rafraîchissement (60 à 3600 s, 300 par défaut) fixe la fréquence de lecture du cloud LetPot. L'accès est **uniquement via le cloud** : les identifiants ne sont envoyés qu'au cloud LetPot.

## Utilisation

Lancez une recherche dans Gladys : chaque jardin de votre compte est trouvé comme un appareil avec une fonction **Connexion au cloud** (100 = en ligne, 0 = hors ligne). Ajoutez-le à vos tableaux de bord et à vos scènes.

## Scènes et tableaux de bord

- **Déclencheurs** : _Jardin de nouveau en ligne_ et _Jardin hors ligne_, avec un filtre par jardin et le nom du jardin en variable.
- **Action** : _Actualiser les jardins_ lit le cloud LetPot et renvoie le nombre de jardins trouvés et en ligne.
- **Widget** : _Jardins LetPot_ affiche l'état de chaque jardin et un bouton pour actualiser.

## Limites

L'éclairage, la pompe, le mode de croissance et le niveau d'eau ne sont pas encore disponibles : LetPot ne les expose que par un protocole MQTT binaire qui demande une bibliothèque cliente MQTT, que cette intégration n'embarque pas. L'API cloud utilisée n'est pas officielle et peut changer.

## Aide

Une question ou un problème ? Posez-la sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-letpot/issues).
