/**
 * API Vercel Serverless Function pour générer une image PNG du texte annoté
 *
 * Input: { text: string, annotations: Annotation[] }
 * Output: PNG image (buffer)
 */

import { createCanvas } from 'canvas';

/**
 * Mesure la largeur d'un texte
 */
function measureText(ctx, text, fontSize) {
  ctx.font = `${fontSize}px system-ui, -apple-system, sans-serif`;
  return ctx.measureText(text).width;
}

/**
 * Découpe le texte en lignes pour respecter la largeur maximale
 */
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

/**
 * Génère l'image avec canvas
 */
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

/**
 * Gestionnaire de la requête
 */
export default function handler(req, res) {
  // Accepter seulement les requêtes POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Méthode non autorisée' });
  }

  try {
    const { text, annotations } = req.body;

    // Validation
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
}
