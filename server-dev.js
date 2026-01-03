/**
 * Serveur de développement local pour simuler les APIs Vercel
 * Utiliser : node server-dev.js
 */

import express from 'express';
import { createCanvas } from 'canvas';

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// ========================================
// API: /api/annotate
// ========================================

// Mapping des ponctuations vers leurs symboles
const PUNCTUATION_SYMBOLS = {
  period: { char: '.', symbol: '↘' },
  comma: { char: ',', symbol: '▶' },
  question: { char: '?', symbol: '↗' },
  exclamation: { char: '!', symbol: '➔ ↗ ↘' },
  colon: { char: ':', symbol: '▶' },
  semicolon: { char: ';', symbol: '➔' },
  ellipsis: { char: '...', symbol: '➔' },
};

function annotateText(text, config) {
  const annotations = [];
  const originalText = text;

  for (let i = 0; i < text.length; i++) {
    // Toujours vérifier les points de suspension en premier pour éviter de les annoter comme 3 points séparés
    if (text.slice(i, i + 3) === '...') {
      // Si l'annotation des points de suspension est activée, annoter
      if (config.ellipsis) {
        annotations.push({
          position: i,
          punctuation: '...',
          symbol: PUNCTUATION_SYMBOLS.ellipsis.symbol,
        });
      }
      // Dans tous les cas, sauter les 3 points pour ne pas les traiter individuellement
      i += 2;
      continue;
    }

    const char = text[i];

    if (config.period && char === '.') {
      annotations.push({
        position: i,
        punctuation: '.',
        symbol: PUNCTUATION_SYMBOLS.period.symbol,
      });
    } else if (config.comma && char === ',') {
      annotations.push({
        position: i,
        punctuation: ',',
        symbol: PUNCTUATION_SYMBOLS.comma.symbol,
      });
    } else if (config.question && char === '?') {
      annotations.push({
        position: i,
        punctuation: '?',
        symbol: PUNCTUATION_SYMBOLS.question.symbol,
      });
    } else if (config.exclamation && char === '!') {
      annotations.push({
        position: i,
        punctuation: '!',
        symbol: PUNCTUATION_SYMBOLS.exclamation.symbol,
      });
    } else if (config.colon && char === ':') {
      annotations.push({
        position: i,
        punctuation: ':',
        symbol: PUNCTUATION_SYMBOLS.colon.symbol,
      });
    } else if (config.semicolon && char === ';') {
      annotations.push({
        position: i,
        punctuation: ';',
        symbol: PUNCTUATION_SYMBOLS.semicolon.symbol,
      });
    }
  }

  // Créer le texte annoté
  let annotatedText = '';
  let lastIndex = 0;

  annotations.forEach((annotation) => {
    annotatedText += text.slice(lastIndex, annotation.position);
    annotatedText += annotation.punctuation + annotation.symbol;
    lastIndex = annotation.position + annotation.punctuation.length;
  });
  annotatedText += text.slice(lastIndex);

  return {
    originalText,
    annotatedText,
    annotations,
  };
}

app.post('/api/annotate', (req, res) => {
  try {
    const { texts, config } = req.body;

    if (!texts || !Array.isArray(texts)) {
      return res.status(400).json({ error: 'Le champ "texts" doit être un tableau' });
    }

    if (!config || typeof config !== 'object') {
      return res.status(400).json({ error: 'Le champ "config" est requis' });
    }

    const results = texts.map((text) => annotateText(text, config));

    res.status(200).json({ results });
  } catch (error) {
    console.error('Erreur lors de l\'annotation:', error);
    res.status(500).json({ error: 'Erreur lors de l\'annotation des textes' });
  }
});

// ========================================
// API: /api/generate-image
// ========================================

function measureText(ctx, text, fontSize) {
  ctx.font = `${fontSize}px system-ui, -apple-system, sans-serif`;
  return ctx.measureText(text).width;
}

function wrapText(ctx, text, maxWidth, fontSize) {
  ctx.font = `${fontSize}px system-ui, -apple-system, sans-serif`;

  const lines = [];

  // D'abord, séparer par les sauts de ligne
  const paragraphs = text.split('\n');

  // Pour chaque paragraphe, wrapper les mots
  paragraphs.forEach((paragraph) => {
    const words = paragraph.split(' ');
    let currentLine = '';

    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;

      if (testWidth > maxWidth && currentLine) {
        // La ligne est trop longue, on ajoute la ligne courante
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }

    // Ajouter la dernière ligne du paragraphe
    if (currentLine) {
      lines.push(currentLine);
    }
  });

  // Si pas de lignes (texte vide), retourner au moins une ligne vide
  if (lines.length === 0) {
    lines.push('');
  }

  return lines;
}

function generateImage(text, annotations) {
  const width = 800;
  const padding = 40;
  const maxTextWidth = width - padding * 2;
  const textFontSize = 20;
  const symbolFontSize = 16;
  const lineHeight = 50;

  // Créer un canvas temporaire pour mesurer
  const tempCanvas = createCanvas(100, 100);
  const tempCtx = tempCanvas.getContext('2d');
  const lines = wrapText(tempCtx, text, maxTextWidth, textFontSize);

  console.log(`[Image] Nombre de lignes détectées: ${lines.length}`);
  console.log(`[Image] Lignes:`, lines);

  // Calculer la hauteur nécessaire avec marge très généreuse
  const estimatedHeight = Math.max(
    padding * 2 + lines.length * lineHeight + 100,
    400 // Minimum 400px de hauteur
  );

  // Créer le vrai canvas
  const canvas = createCanvas(width, estimatedHeight);
  const ctx = canvas.getContext('2d');

  // Fond blanc
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, estimatedHeight);

  // Créer une map des positions de caractères vers les annotations
  const annotationMap = new Map();
  annotations.forEach((annotation) => {
    annotationMap.set(annotation.position, annotation);
  });

  // Dessiner chaque ligne
  let charPosition = 0;
  let y = padding + 30;

  lines.forEach((line) => {
    let x = padding;

    // Parcourir chaque caractère de la ligne
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      const globalPos = charPosition + i;

      // Dessiner le caractère
      ctx.font = `${textFontSize}px system-ui, -apple-system, sans-serif`;
      ctx.fillStyle = '#000000';
      ctx.fillText(char, x, y);

      // Si ce caractère a une annotation, dessiner le symbole au-dessus
      const annotation = annotationMap.get(globalPos);
      if (annotation) {
        ctx.font = `${symbolFontSize}px system-ui, -apple-system, sans-serif`;
        ctx.fillStyle = '#2563eb';
        const symbolWidth = ctx.measureText(annotation.symbol).width;
        const charWidth = ctx.measureText(char).width;
        const symbolX = x + (charWidth - symbolWidth) / 2;
        ctx.fillText(annotation.symbol, symbolX, y - 22);
      }

      // Avancer la position x
      const charWidth = measureText(ctx, char, textFontSize);
      x += charWidth;
    }

    // Passer à la ligne suivante
    y += lineHeight;
    charPosition += line.length + 1;
  });

  return canvas.toBuffer('image/png');
}

app.post('/api/generate-image', (req, res) => {
  try {
    const { text, annotations } = req.body;

    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Le champ "text" est requis' });
    }

    if (!annotations || !Array.isArray(annotations)) {
      return res.status(400).json({ error: 'Le champ "annotations" doit être un tableau' });
    }

    // Générer l'image
    const imageBuffer = generateImage(text, annotations);

    // Retourner l'image
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', 'attachment; filename="prosody.png"');
    res.status(200).send(imageBuffer);
  } catch (error) {
    console.error('Erreur lors de la génération de l\'image:', error);
    res.status(500).json({ error: 'Erreur lors de la génération de l\'image' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', mode: 'development' });
});

app.listen(PORT, () => {
  console.log(`\n✅ Serveur de développement lancé sur http://localhost:${PORT}`);
  console.log(`📡 APIs disponibles :`);
  console.log(`   - POST http://localhost:${PORT}/api/annotate ✅`);
  console.log(`   - POST http://localhost:${PORT}/api/generate-image ✅\n`);
  console.log(`💡 Lancez "pnpm dev" dans un autre terminal pour le frontend\n`);
});
