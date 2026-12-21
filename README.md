# Bergie Magic v1.0

Application web statique gratuite, en français. Aucun compte ni serveur requis pour les créations locales.

## Démarrage
Ouvrir `index.html` dans Chrome/Firefox pour tester les outils. Pour tester les liens partageables, héberger les trois fichiers `index.html`, `style.css`, `app.js` sur un site HTTPS public (GitHub Pages, Netlify, etc.).

## Fonctionnalités
- Magic Photo : importer, filtrer, légender et exporter une photo PNG (traitement local).
- Magic Vidéo : animer un message et exporter une vidéo WebM sur navigateurs compatibles (sans audio).
- Magic Surprise : créer une carte avec nom, occasion et message; générer un lien; partager via le système natif ou Facebook.

## Limites importantes
- Pas d'intégration en tant que plugin dans l'application Facebook officielle.
- Le partage Facebook ouvre une fenêtre de partage de lien; il ne publie pas automatiquement au nom de l'utilisateur.
- Les paramètres des cartes sont dans l'URL. Ne pas y mettre de données sensibles. L'aperçu Facebook Open Graph est générique; pour un aperçu personnalisé par carte, il faudra un service serveur.
- Le partage de photos/vidéos nécessite de les télécharger puis de les joindre manuellement à Facebook.
- L'export WebM n'est pas compatible avec tous les navigateurs iOS.
- Aucune génération IA ni paiement dans cette version.

## Publication simple
Sur GitHub : créer un dépôt public, ajouter les 3 fichiers à la racine, puis Settings > Pages > Deploy from a branch > main / root. Attendre l'URL HTTPS et tester la carte depuis un téléphone.

## Confidentialité
Les photos restent dans le navigateur. Les cartes partagées mettent leur texte dans l'URL, qui peut être visible par les destinataires et services de partage.
Bergie Magic v1.0 - Première publication
