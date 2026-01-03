/**
 * Parse un fichier texte et détecte les textes multiples séparés par "#########"
 */
export const parseTextFile = (text: string): string[] => {
  // Séparateur pour les textes multiples
  const SEPARATOR = '#########';

  // Split par le séparateur et nettoyer
  const texts = text
    .split(SEPARATOR)
    .map(t => t.trim())
    .filter(Boolean);

  return texts.length > 0 ? texts : [text];
};

/**
 * Lit un fichier et retourne son contenu
 */
export const readTextFile = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const text = e.target?.result as string;
      resolve(text);
    };

    reader.onerror = () => {
      reject(new Error('Erreur lors de la lecture du fichier'));
    };

    reader.readAsText(file);
  });
};

/**
 * Valide qu'un fichier est un fichier texte
 */
export const isValidTextFile = (file: File): boolean => {
  return file.type === 'text/plain' || file.name.endsWith('.txt');
};
