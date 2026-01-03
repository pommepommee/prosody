/**
 * Copie du texte dans le presse-papier
 */
export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    // Utiliser l'API moderne du clipboard si disponible
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    // Fallback pour les navigateurs plus anciens
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    document.body.appendChild(textArea);
    textArea.select();

    const success = document.execCommand('copy');
    document.body.removeChild(textArea);

    return success;
  } catch (error) {
    console.error('Erreur lors de la copie:', error);
    return false;
  }
};

/**
 * Copie du HTML dans le presse-papier (pour Word/Google Docs)
 * Les symboles seront en exposant grâce aux balises <sup>
 */
export const copyHTMLToClipboard = async (html: string, plainText: string): Promise<boolean> => {
  try {
    // Utiliser l'API moderne Clipboard avec support du HTML
    if (navigator.clipboard && navigator.clipboard.write) {
      const htmlBlob = new Blob([html], { type: 'text/html' });
      const textBlob = new Blob([plainText], { type: 'text/plain' });

      const clipboardItem = new ClipboardItem({
        'text/html': htmlBlob,
        'text/plain': textBlob,
      });

      await navigator.clipboard.write([clipboardItem]);
      return true;
    }

    // Fallback : copier uniquement le texte brut si pas de support HTML
    return await copyToClipboard(plainText);
  } catch (error) {
    console.error('Erreur lors de la copie HTML:', error);
    // Fallback sur la copie texte simple
    return await copyToClipboard(plainText);
  }
};
