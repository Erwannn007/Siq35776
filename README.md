# 💗 MewZiqq

👉 **Mon appli : https://erwannn007.github.io/Siq35776/**

Ton lecteur de musique perso, connecté à YouTube, en style Liquid Glass rose et violet.

Ce que tu peux faire :
- **Te connecter avec ton compte Google** pour retrouver toutes tes playlists YouTube et tes titres aimés.
- **Chercher** n'importe quel son, ou coller un lien YouTube.
- **Faire tes propres playlists** : créer, renommer, supprimer, ajouter ou retirer des titres, copier une playlist YouTube pour la modifier.
- **Gérer ta file d'attente** : lire ensuite, ajouter à la file, aléatoire, répéter la file ou un titre.
- **Écran de lecture** avec la pochette en grand et sa couleur tout autour, plus un bouton « Clip » pour voir la vidéo.
- **Commandes sur l'écran verrouillé** (titre, pochette, suivant/précédent).
- **L'installer comme une appli** sur l'écran d'accueil de ton iPhone.

Tes playlists MewZiqq sont enregistrées **sur ton appareil**, dans le navigateur. Elles ne modifient pas ton compte YouTube.

---

## 🚀 Mise en ligne (à faire une seule fois, ~15 min)

Pour que l'appli marche sur ton iPhone, il faut la mettre en ligne. **GitHub Pages** est gratuit et très simple.

### Étape 1 : Mettre l'appli sur GitHub Pages

1. Crée un compte sur [github.com](https://github.com) si tu n'en as pas.
2. Clique sur **New repository**, appelle-le `mewziqq` et coche **Public**. Clique sur **Create repository**.
3. Clique sur **uploading an existing file** et glisse **tout le contenu** du dossier `mewziqq`
   (`index.html`, `manifest.webmanifest`, `sw.js` et les dossiers `css`, `js`, `icons`). Clique sur **Commit changes**.
4. Va dans **Settings → Pages**. Dans « Branch », choisis `main` puis `/ (root)` et clique sur **Save**.
5. Attends une minute : ton appli est en ligne sur
   **`https://erwannn007.github.io/Siq35776/`** 🎉

> À ce stade, tu peux déjà écouter de la musique en collant des liens YouTube dans la recherche.

### Étape 2 : Connecter YouTube (clé Google gratuite)

1. Va sur [console.cloud.google.com](https://console.cloud.google.com) et connecte-toi avec ton compte Google.
2. En haut, crée un **nouveau projet** et appelle-le `MewZiqq`.
3. Menu ☰ → **API et services → Bibliothèque**. Cherche **YouTube Data API v3** et clique sur **Activer**.
4. Menu ☰ → **API et services → Écran de consentement OAuth** (ou **Google Auth Platform**) :
   - Type d'utilisateur : **Externe**.
   - Nom de l'appli : `MewZiqq`, avec ton e-mail comme adresse d'assistance et adresse de contact.
   - Dans **Utilisateurs test** (ou **Audience → Test users**), **ajoute ton adresse Gmail**. C'est indispensable !
5. Menu ☰ → **API et services → Identifiants → Créer des identifiants → ID client OAuth** :
   - Type : **Application Web**
   - **Origines JavaScript autorisées** : `https://erwannn007.github.io`
   - **URI de redirection autorisés** : `https://erwannn007.github.io/Siq35776/` (avec le `/` à la fin)
   - Clique sur **Créer** et **copie l'ID client** (il finit par `.apps.googleusercontent.com`).
6. Sur GitHub, ouvre `js/config.js` et clique sur le crayon ✏️ pour le modifier. Remplace
   `COLLE-TON-CLIENT-ID-ICI.apps.googleusercontent.com` par ton ID client, puis clique sur **Commit changes**.
7. Attends une minute, ouvre ton appli et clique sur **Se connecter avec Google**. ✨

> Google va afficher « Google n'a pas validé cette application ». C'est normal, c'est **ton** appli à toi :
> clique sur **Continuer**.

### Étape 3 : L'installer sur ton iPhone

Ouvre ton lien dans **Safari**, puis bouton **Partager** → **Sur l'écran d'accueil**.

---

## 🎧 À savoir sur iPhone

- **Écran verrouillé :** iOS met en pause le lecteur YouTube quand tu verrouilles. Pour relancer la musique, allume l'écran ou ouvre le **Centre de contrôle** et appuie sur **▶︎**. Ça marche mieux dans Safari que depuis l'icône de l'écran d'accueil, et ça dépend de la version d'iOS.
- **Reconnexion :** Google déconnecte l'appli toutes les heures environ. Tes playlists (même celles importées de YouTube) restent disponibles. Tu dois juste te reconnecter pour actualiser ou faire une recherche.
- Certaines vidéos (souvent des clips officiels) ne sont **pas autorisées hors de YouTube**. MewZiqq passe alors au titre suivant.
- La recherche utilise ton quota YouTube gratuit, soit environ **100 recherches par jour**, ce qui suffit largement.

## 🎨 Personnaliser

Les couleurs et les arrondis sont dans `css/style.css`, tout en haut (`--r: 46px`, `--pink`, `--violet`, …).
