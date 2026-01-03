/**
 * API Vercel Serverless Function pour annoter les textes
 *
 * Input: { texts: string[], config: PunctuationConfig }
 * Output: { results: AnnotatedResult[] }
 */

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

/**
 * Annote un texte selon la configuration
 */
function annotateText(text, config) {
  const annotations = [];
  const originalText = text;

  // Parcourir le texte caractère par caractère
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
      i += 2; // Sauter les 2 prochains caractères (le 3ème sera sauté par i++)
      continue;
    }

    const char = text[i];

    // Vérifier chaque type de ponctuation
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

  // Créer le texte annoté (pour la copie dans le clipboard)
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

/**
 * Gestionnaire de la requête
 */
export default function handler(req, res) {
  // Accepter seulement les requêtes POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Méthode non autorisée' });
  }

  try {
    const { texts, config } = req.body;

    // Validation
    if (!texts || !Array.isArray(texts)) {
      return res.status(400).json({ error: 'Le champ "texts" doit être un tableau' });
    }

    if (!config || typeof config !== 'object') {
      return res.status(400).json({ error: 'Le champ "config" est requis' });
    }

    // Annoter chaque texte
    const results = texts.map((text) => annotateText(text, config));

    // Retourner les résultats
    res.status(200).json({ results });
  } catch (error) {
    console.error('Erreur lors de l\'annotation:', error);
    res.status(500).json({ error: 'Erreur lors de l\'annotation des textes' });
  }
}
