# Prosody

Application web pour annoter automatiquement les textes avec des symboles d'intonation au-dessus des ponctuations.

![Prosody](assets/intonations.png)

## Description

Prosody est un outil conçu pour aider à la lecture à voix haute en ajoutant des symboles visuels d'intonation au-dessus des ponctuations. Ces symboles indiquent comment moduler la voix :

- **Point (.)** → ↘ (voix qui baisse, pause longue)
- **Virgule (,)** → ▶ (en suspens, pause courte)
- **Point d'interrogation (?)** → ↗ (voix qui monte, pause longue)
- **Point d'exclamation (!)** → ➔ ↗ ↘ (afficher les 3 symboles, pause longue)
- **Deux points (:)** → ▶ (en suspens, pause courte)
- **Point-virgule (;)** → ➔ (en suspens, pause longue)
- **Points de suspension (...)** → ➔ (en suspens, pause longue)

## Fonctionnalités

- ✅ Saisie de texte directe ou import par glisser-déposer de fichiers .txt
- ✅ Support de fichiers multi-textes (séparés par `#########`)
- ✅ Configuration personnalisable des annotations (checkboxes pour chaque ponctuation)
- ✅ Prévisualisation avec symboles positionnés au-dessus des ponctuations
- ✅ Copie du texte annoté dans le presse-papier
- ✅ Téléchargement d'image PNG du texte annoté
- ✅ Interface moderne et responsive
- ✅ Gestion de plusieurs textes simultanément avec onglets

## Technologies utilisées

### Frontend
- **React 19** avec hooks
- **TypeScript** pour la sécurité des types
- **Vite** pour le build et le développement rapide
- **CSS moderne** avec variables CSS et Flexbox/Grid

### Backend
- **Vercel Serverless Functions** (Node.js)
- **Canvas API** (node-canvas) pour la génération d'images

### Déploiement
- **Vercel** pour l'hébergement frontend et backend

## Installation

### Prérequis

- Node.js 18+ ou supérieur
- pnpm (ou npm/yarn)

### Installation locale

```bash
# Cloner le repository
git clone <votre-repo>
cd prosody

# Installer les dépendances
pnpm install

# Approuver les builds natifs (pour canvas)
pnpm approve-builds canvas
pnpm rebuild canvas
```

## Développement

### Lancer en local avec Vercel Dev

```bash
# Option 1 : Avec Vercel CLI (recommandé pour tester les APIs)
vercel dev
```

Cette commande lance :
- Le serveur Vite sur le port défini par Vercel
- Les APIs serverless accessibles via `/api/*`

### Lancer uniquement le frontend

```bash
# Option 2 : Seulement le frontend (sans APIs)
pnpm dev
```

Le frontend sera accessible sur `http://localhost:5173` (les APIs ne fonctionneront pas).

## Structure du projet

```
prosody/
├── src/
│   ├── components/           # Composants React
│   │   ├── TextInput.tsx     # Zone de saisie + drag & drop
│   │   ├── PunctuationSettings.tsx  # Configuration des annotations
│   │   ├── ResultPreview.tsx # Affichage des résultats
│   │   └── ActionButtons.tsx # Boutons copier/télécharger
│   ├── utils/                # Fonctions utilitaires
│   │   ├── fileParser.ts     # Parse fichiers texte
│   │   └── clipboard.ts      # Gestion du presse-papier
│   ├── App.tsx               # Composant principal
│   ├── App.css               # Styles de l'application
│   └── main.tsx              # Point d'entrée
├── api/                      # Serverless Functions (Vercel)
│   ├── annotate.js           # API d'annotation des textes
│   └── generate-image.js     # API de génération d'images PNG
├── public/                   # Fichiers statiques
├── vercel.json               # Configuration Vercel
├── vite.config.ts            # Configuration Vite
└── package.json              # Dépendances
```

## Usage

### 1. Saisir ou importer du texte

Deux options :
- **Saisie directe** : Tapez votre texte dans la zone de texte
- **Glisser-déposer** : Glissez un fichier `.txt` dans la zone prévue

### 2. Format multi-textes

Pour annoter plusieurs textes en une fois, séparez-les par `#########` dans votre fichier :

```
Premier texte à annoter.
#########
Deuxième texte, différent ?
#########
Troisième texte !
```

L'application détectera automatiquement les 3 textes et créera 3 résultats distincts.

### 3. Configurer les annotations

Sélectionnez les ponctuations à annoter avec les checkboxes dans le panneau de droite.

Utilisez les boutons :
- **Tout sélectionner** : Active toutes les annotations
- **Tout désélectionner** : Désactive toutes les annotations

### 4. Annoter

Cliquez sur le bouton **"Annoter"** pour traiter le(s) texte(s).

### 5. Résultats

Les résultats s'affichent avec :
- Les symboles positionnés **au-dessus** des ponctuations (balise `<ruby>`)
- Des onglets si plusieurs textes
- Le nombre d'annotations appliquées

### 6. Actions

Pour chaque résultat :
- **Copier le texte** : Copie le texte annoté dans le presse-papier
- **Télécharger l'image** : Génère et télécharge une image PNG

## APIs

### POST /api/annotate

Annote un ou plusieurs textes selon la configuration.

**Body** :
```json
{
  "texts": ["texte1", "texte2"],
  "config": {
    "period": true,
    "comma": true,
    "question": true,
    "exclamation": true,
    "colon": true,
    "semicolon": true,
    "ellipsis": true
  }
}
```

**Response** :
```json
{
  "results": [
    {
      "originalText": "Bonjour, comment allez-vous ?",
      "annotatedText": "Bonjour,▶ comment allez-vous ?↗",
      "annotations": [
        { "position": 7, "punctuation": ",", "symbol": "▶" },
        { "position": 28, "punctuation": "?", "symbol": "↗" }
      ]
    }
  ]
}
```

### POST /api/generate-image

Génère une image PNG du texte annoté.

**Body** :
```json
{
  "text": "Bonjour, comment allez-vous ?",
  "annotations": [
    { "position": 7, "punctuation": ",", "symbol": "▶" },
    { "position": 28, "punctuation": "?", "symbol": "↗" }
  ]
}
```

**Response** : Image PNG (buffer)

## Déploiement sur Vercel

### Méthode 1 : Via l'interface Vercel

1. Créez un compte sur [vercel.com](https://vercel.com)
2. Cliquez sur "New Project"
3. Importez votre repository Git
4. Vercel détectera automatiquement Vite et la configuration
5. Cliquez sur "Deploy"

### Méthode 2 : Via la CLI

```bash
# Installer la CLI Vercel
npm i -g vercel

# Se connecter
vercel login

# Déployer en production
vercel --prod
```

Votre application sera accessible sur `https://votre-projet.vercel.app`

## Configuration Vercel

Le fichier `vercel.json` configure :
- Le build command : `pnpm build`
- Le dossier de sortie : `dist`
- La mémoire et timeout des serverless functions

```json
{
  "buildCommand": "pnpm build",
  "outputDirectory": "dist",
  "functions": {
    "api/**/*.js": {
      "memory": 1024,
      "maxDuration": 10
    }
  }
}
```

## Développement local des APIs

Pour tester les APIs en local sans Vercel :

1. Créez un serveur Express simple qui importe les fonctions
2. Ou utilisez `vercel dev` (recommandé)

## Personnalisation

### Modifier les symboles

Éditez le fichier `api/annotate.js` :

```javascript
const PUNCTUATION_SYMBOLS = {
  period: { char: '.', symbol: '↘' },
  comma: { char: ',', symbol: '▶' },
  // ...
};
```

### Modifier le style

Éditez `src/App.css` pour personnaliser les couleurs, espacements, etc.

Variables CSS disponibles :
```css
:root {
  --color-primary: #2563eb;
  --color-bg: #ffffff;
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);
  /* ... */
}
```

## Limitations

- Taille maximale des fichiers : ~10 MB
- Timeout des serverless functions : 10 secondes
- Les points de suspension doivent être exactement `...` (3 points)

## Contribuer

Les contributions sont les bienvenues ! N'hésitez pas à :
- Signaler des bugs
- Proposer des nouvelles fonctionnalités
- Soumettre des pull requests

## Licence

MIT

## Auteur

Créé avec React + Vite + Vercel
