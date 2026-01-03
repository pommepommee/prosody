import { useState } from 'react';

export interface Annotation {
  position: number;
  punctuation: string;
  symbol: string;
}

export interface AnnotatedResult {
  originalText: string;
  annotatedText: string;
  annotations: Annotation[];
}

interface ResultPreviewProps {
  results: AnnotatedResult[];
}

export const ResultPreview = ({ results }: ResultPreviewProps) => {
  const [activeTab, setActiveTab] = useState(0);

  if (results.length === 0) {
    return null;
  }

  /**
   * Rend le texte avec les annotations au-dessus des ponctuations
   * Utilise la balise <ruby> pour positionner les symboles
   */
  const renderAnnotatedText = (result: AnnotatedResult) => {
    const { originalText, annotations } = result;
    const elements: React.ReactElement[] = [];
    let lastIndex = 0;

    // Trier les annotations par position
    const sortedAnnotations = [...annotations].sort((a, b) => a.position - b.position);

    sortedAnnotations.forEach((annotation, idx) => {
      const { position, punctuation, symbol } = annotation;

      // Ajouter le texte avant la ponctuation
      if (position > lastIndex) {
        elements.push(
          <span key={`text-${idx}`}>{originalText.slice(lastIndex, position)}</span>
        );
      }

      // Ajouter la ponctuation avec son symbole au-dessus
      elements.push(
        <ruby key={`ruby-${idx}`} className="annotated-punctuation">
          {punctuation}
          <rt className="annotation-symbol">{symbol}</rt>
        </ruby>
      );

      lastIndex = position + punctuation.length;
    });

    // Ajouter le reste du texte
    if (lastIndex < originalText.length) {
      elements.push(
        <span key="text-end">{originalText.slice(lastIndex)}</span>
      );
    }

    return <div className="annotated-text">{elements}</div>;
  };

  return (
    <div className="result-preview">
      <h2>Résultats</h2>

      {/* Onglets si plusieurs textes */}
      {results.length > 1 && (
        <div className="tabs">
          {results.map((_, index) => (
            <button
              key={index}
              className={`tab ${activeTab === index ? 'active' : ''}`}
              onClick={() => setActiveTab(index)}
            >
              Texte {index + 1}
            </button>
          ))}
        </div>
      )}

      {/* Contenu du résultat actif */}
      <div className="result-content">
        {renderAnnotatedText(results[activeTab])}

        {/* Statistiques */}
        <div className="result-stats">
          {results[activeTab].annotations.length} annotation
          {results[activeTab].annotations.length > 1 ? 's' : ''} appliquée
          {results[activeTab].annotations.length > 1 ? 's' : ''}
        </div>
      </div>
    </div>
  );
};
