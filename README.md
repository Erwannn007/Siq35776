# 💗 MewZiqq

👉 **Mon appli : https://erwannn007.github.io/Siq35776/**

Ton lecteur de musique perso, connecté à YouTube, en style Liquid Glass rose et violet.

Ce que tu peux faire :
- **Te connecter avec ton compte Google** pour retrouver toutes tes playlists YouTube et tes titres aimés.
- **Chercher** n'importe quel son, ou coller un lien YouTube.
- **Faire tes propres playlists** : créer, renommer, supprimer, ajouter ou retirer des titres, copier une playlist YouTube pour la modifier.
- **Gérer ta file d'attente** : lire ensuite, ajouter à la file, aléatoire, répéter la file ou un titre.
- **Écran de lecture** avec la pochette en grand et sa couleur tout autour, plus un bouton « Clip » pour voir la vidéo.
- **Musique en arrière-plan** : elle continue quand tu quittes l'appli ou verrouilles l'iPhone (avec ton serveur audio, voir plus bas).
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

## 🎧 Musique en arrière-plan (serveur audio)

**Pourquoi ?** MewZiqq lisait la musique via le lecteur vidéo de YouTube. Or iOS met **toute vidéo** en pause
dès que tu quittes l'appli, et la bloque même quand tu appuies sur ▶︎. C'est une limite d'iOS (et de YouTube, qui réserve
ça à Premium) : aucun réglage de l'appli ne peut la contourner.

**La solution :** un petit serveur **à toi** qui récupère le son des vidéos (avec [yt-dlp](https://github.com/yt-dlp/yt-dlp))
et l'envoie à l'appli en **fichier audio**. L'iPhone le lit alors comme une vraie musique : arrière-plan, écran verrouillé,
Centre de contrôle, enchaînement automatique des titres. Le lecteur YouTube ne sert plus qu'au bouton « Clip ».

Le serveur est dans le dossier [`server/`](server/). Il garde les sons déjà écoutés en cache
(3 Go par défaut) et prépare toujours les 2 titres suivants pour que tout s'enchaîne sans attente.

### Option A (recommandée) : sur ton ordinateur, avec Docker

Le plus fiable : YouTube bloque souvent les serveurs « cloud », mais pas une connexion de maison.
Ton ordi doit rester allumé quand tu écoutes.

1. Installe [Docker Desktop](https://www.docker.com/products/docker-desktop/) et lance-le.
2. Télécharge ce dépôt (bouton vert **Code → Download ZIP** sur GitHub) et dézippe-le.
3. Dans le dossier `server`, copie `.env.example` en `.env` et remplace le mot de passe par un mot de passe long à toi.
4. Ouvre un terminal dans le dossier `server` et tape :
   ```
   docker compose up -d
   docker compose logs tunnel
   ```
5. Dans ce qui s'affiche, copie l'adresse `https://….trycloudflare.com`.
6. Dans MewZiqq : **Compte → Serveur audio**, colle l'adresse et ton mot de passe, puis **Enregistrer**.
   Tu dois voir « ✅ Serveur audio connecté ».

> L'adresse `trycloudflare.com` change quand l'ordi redémarre : refais les étapes 4 à 6.
> Pour une adresse fixe, crée un tunnel nommé gratuit sur Cloudflare (Zero Trust → Tunnels).

Sans Docker : installe Node 18+, `yt-dlp`, `ffmpeg` et `deno`, puis `MEWZIQQ_KEY=ton-mot-de-passe node server/server.js`.

### Option B : sur un hébergeur (Render, Koyeb, Fly.io…)

Le dossier `server` contient un `Dockerfile` : déploie-le et ajoute la variable `MEWZIQQ_KEY` (ton mot de passe).
⚠️ YouTube refuse souvent les serveurs cloud (« Sign in to confirm you're not a bot »). Dans ce cas, exporte tes cookies
YouTube en `cookies.txt` (extension « Get cookies.txt LOCALLY »), mets-le sur le serveur et définis `COOKIES_FILE`.
Les offres gratuites s'endorment aussi après quelques minutes : le premier son met alors du temps à démarrer.

### Bon à savoir

- Le premier passage d'un titre prend quelques secondes (le serveur le prépare), ensuite c'est instantané.
- Si le serveur ne répond pas et que l'appli est ouverte, MewZiqq lit le titre via YouTube comme avant.
- Le serveur yt-dlp se met à jour tout seul chaque jour (YouTube change souvent ses règles).

## 🎧 À savoir sur iPhone

- **Reconnexion :** Google déconnecte l'appli toutes les heures environ. Tes playlists (même celles importées de YouTube) restent disponibles. Tu dois juste te reconnecter pour actualiser ou faire une recherche.
- Certaines vidéos (souvent des clips officiels) ne sont **pas autorisées hors de YouTube**. MewZiqq passe alors au titre suivant.
- La recherche utilise ton quota YouTube gratuit, soit environ **100 recherches par jour**, ce qui suffit largement.

## 🎨 Personnaliser

Les couleurs et les arrondis sont dans `css/style.css`, tout en haut (`--r: 46px`, `--pink`, `--violet`, …).
