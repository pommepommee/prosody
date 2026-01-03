import { useState } from 'react';
import { TextInput } from './components/TextInput';
import { PunctuationSettings, type PunctuationConfig } from './components/PunctuationSettings';
import { ResultPreview, type AnnotatedResult } from './components/ResultPreview';
import { ActionButtons } from './components/ActionButtons';
import './App.css';

function App() {
  const [inputText, setInputText] = useState('');
  const [texts, setTexts] = useState<string[]>([]);
  const [results, setResults] = useState<AnnotatedResult[]>([]);
  const [punctuationConfig, setPunctuationConfig] = useState<PunctuationConfig>({
    period: true,
    comma: true,
    question: true,
    exclamation: true,
    colon: true,
    semicolon: true,
    ellipsis: true,
  });
  const [isProcessing, setIsProcessing] = useState(false);

  const handleTextChange = (text: string) => {
    setInputText(text);
    // Réinitialiser les textes multiples si l'utilisateur tape
    if (texts.length > 0) {
      setTexts([]);
    }
  };

  const handleMultipleTextsDetected = (detectedTexts: string[]) => {
    setTexts(detectedTexts);
    setInputText('');
  };

  const handleAnnotate = async () => {
    // Déterminer quels textes annoter
    const textsToAnnotate = texts.length > 0 ? texts : [inputText];

    if (textsToAnnotate.length === 0 || textsToAnnotate[0].trim() === '') {
      alert('Veuillez saisir un texte ou charger un fichier');
      return;
    }

    setIsProcessing(true);

    try {
      // Appel à l'API d'annotation
      const response = await fetch('/api/annotate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          texts: textsToAnnotate,
          config: punctuationConfig,
        }),
      });

      if (!response.ok) {
        throw new Error('Erreur lors de l\'annotation');
      }

      const data = await response.json();
      setResults(data.results);
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de l\'annotation des textes');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <h1>Prosody</h1>
        <p className="subtitle">Annotation automatique de textes avec symboles d'intonation</p>
      </header>

      {/* Contenu principal */}
      <main className="main-content">
        {/* Colonne gauche : Input + Bouton */}
        <div className="left-column">
          <TextInput
            onTextChange={handleTextChange}
            onMultipleTextsDetected={handleMultipleTextsDetected}
          />

          <button
            onClick={handleAnnotate}
            className="btn-annotate"
            disabled={isProcessing}
          >
            {isProcessing ? (
              <>
                <div className="spinner"></div>
                Annotation en cours...
              </>
            ) : (
              'Annoter'
            )}
          </button>
        </div>

        {/* Colonne droite : Settings */}
        <div className="right-column">
          <PunctuationSettings config={punctuationConfig} onChange={setPunctuationConfig} />
        </div>
      </main>

      {/* Résultats */}
      {results.length > 0 && (
        <section className="results-section">
          <ResultPreview results={results} />

          {/* Boutons d'action pour chaque résultat */}
          <div className="results-actions">
            {results.map((result, index) => (
              <div key={index} className="result-actions-item">
                {results.length > 1 && <h3>Texte {index + 1}</h3>}
                <ActionButtons result={result} textIndex={index} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="footer">
        <p>
          Créé avec React + Vite + Vercel • Symboles d'intonation pour la lecture à voix
          haute
        </p>
      </footer>
    </div>
  );
}

export default App;
