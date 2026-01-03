import { useState } from 'react';
import { copyToClipboard, copyHTMLToClipboard } from '../utils/clipboard';
import type { AnnotatedResult } from './ResultPreview';

interface ActionButtonsProps {
  result: AnnotatedResult;
  textIndex?: number;
}

export const ActionButtons = ({ result, textIndex = 0 }: ActionButtonsProps) => {
  const [copySuccess, setCopySuccess] = useState(false);
  const [copyWordSuccess, setCopyWordSuccess] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleCopy = async () => {
    const success = await copyToClipboard(result.annotatedText);

    if (success) {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } else {
      alert('Erreur lors de la copie dans le presse-papier');
    }
  };

  /**
   * Génère le HTML avec symboles en exposant pour Word/Google Docs
   */
  const generateHTMLWithSuperscript = (): string => {
    const { originalText, annotations } = result;
    let html = '';
    let lastIndex = 0;

    // Trier les annotations par position
    const sortedAnnotations = [...annotations].sort((a, b) => a.position - b.position);

    sortedAnnotations.forEach((annotation) => {
      const { position, punctuation, symbol } = annotation;

      // Ajouter le texte avant la ponctuation
      html += originalText.slice(lastIndex, position);

      // Ajouter la ponctuation avec le symbole en exposant
      html += `${punctuation}<sup>${symbol}</sup>`;

      lastIndex = position + punctuation.length;
    });

    // Ajouter le reste du texte
    html += originalText.slice(lastIndex);

    return html;
  };

  const handleCopyForWord = async () => {
    const html = generateHTMLWithSuperscript();
    const plainText = result.annotatedText;

    const success = await copyHTMLToClipboard(html, plainText);

    if (success) {
      setCopyWordSuccess(true);
      setTimeout(() => setCopyWordSuccess(false), 2000);
    } else {
      alert('Erreur lors de la copie dans le presse-papier');
    }
  };

  const handleDownload = async () => {
    setIsDownloading(true);

    try {
      // Appel à l'API pour générer l'image
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: result.originalText,
          annotations: result.annotations,
        }),
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la génération de l\'image');
      }

      // Télécharger l'image
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `prosody-texte-${textIndex + 1}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
      alert('Erreur lors du téléchargement de l\'image');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="action-buttons">
      <button onClick={handleCopy} className="btn-primary" disabled={copySuccess}>
        {copySuccess ? (
          <>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            Copié !
          </>
        ) : (
          <>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 4 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
            Copier le texte
          </>
        )}
      </button>

      <button onClick={handleCopyForWord} className="btn-primary btn-word" disabled={copyWordSuccess}>
        {copyWordSuccess ? (
          <>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            Copié !
          </>
        ) : (
          <>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            Copier pour Word
          </>
        )}
      </button>

      <button onClick={handleDownload} className="btn-primary" disabled={isDownloading}>
        {isDownloading ? (
          <>
            <div className="spinner"></div>
            Téléchargement...
          </>
        ) : (
          <>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Télécharger l'image
          </>
        )}
      </button>
    </div>
  );
};
