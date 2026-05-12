# ⏰ Reminders PWA

Une PWA minimaliste de rappels avec **notifications push en arrière-plan**.

## Features

- ✅ **Notifications push** — alertes même quand l'onglet est en arrière-plan
- ⏱ **Snooze** — reporter un rappel de 10 minutes depuis la notif
- 💾 **Offline** — fonctionne sans connexion (Service Worker + cache)
- 📦 **Installable** — ajout à l'écran d'accueil (PWA complète)
- 🔄 **Periodic Sync** — vérification périodique en arrière-plan (si supporté)
- 🗂 **Tabs** — sépare les rappels à venir / terminés

## Stack

Zero dépendance. HTML + CSS + JS vanilla + Service Worker.

```
index.html    → App complète (UI + logique)
sw.js         → Service Worker (cache, push, notifs)
manifest.json → Manifest PWA (icône, nom, display)
```

## Déploiement GitHub Pages

1. Fork / push ce repo
2. Settings → Pages → Branch: `main` / `root`
3. Accède à `https://<user>.github.io/<repo>/`
4. Clique **🔔 Activer** pour autoriser les notifications

> **Note** : les notifications push nécessitent HTTPS. GitHub Pages fournit HTTPS gratuitement.

## Navigateurs supportés

| Feature | Chrome | Firefox | Safari |
|---|---|---|---|
| Service Worker | ✅ | ✅ | ✅ |
| Notifications | ✅ | ✅ | ✅ (iOS 16.4+) |
| Periodic Sync | ✅ | ❌ | ❌ |
| Install (PWA) | ✅ | ✅ | ✅ |

## Licence

MIT
