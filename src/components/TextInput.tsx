import { useState, useRef } from 'react';
import { parseTextFile, readTextFile, isValidTextFile } from '../utils/fileParser';

interface TextInputProps {
  onTextChange: (text: string) => void;
  onMultipleTextsDetected: (texts: string[]) => void;
}

export const TextInput = ({ onTextChange, onMultipleTextsDetected }: TextInputProps) => {
  const [inputText, setInputText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [detectedTextsCount, setDetectedTextsCount] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setInputText(text);
    onTextChange(text);
    setDetectedTextsCount(0); // Reset le compteur si l'utilisateur tape
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const processFile = async (file: File) => {
    if (!isValidTextFile(file)) {
      alert('Veuillez déposer un fichier .txt');
      return;
    }

    try {
      const text = await readTextFile(file);
      const texts = parseTextFile(text);

      if (texts.length > 1) {
        // Plusieurs textes détectés
        setDetectedTextsCount(texts.length);
        onMultipleTextsDetected(texts);
        setInputText(''); // Vider la zone de texte
      } else {
        // Un seul texte
        setInputText(text);
        onTextChange(text);
        setDetectedTextsCount(0);
      }
    } catch (error) {
      alert('Erreur lors de la lecture du fichier');
      console.error(error);
    }
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      await processFile(file);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await processFile(file);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="text-input-container">
      <h2>Texte à annoter</h2>

      {/* Zone de saisie */}
      <textarea
        value={inputText}
        onChange={handleTextChange}
        placeholder="Saisissez votre texte ici ou glissez-déposez un fichier .txt..."
        rows={10}
        className="text-area"
      />

      {/* Zone de drag & drop */}
      <div
        className={`drop-zone ${isDragging ? 'dragging' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,text/plain"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />
        <div className="drop-zone-content">
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          <p>
            {isDragging
              ? 'Déposez le fichier ici'
              : 'Glissez un fichier .txt ici ou cliquez pour sélectionner'}
          </p>
        </div>
      </div>

      {/* Indicateur de textes multiples détectés */}
      {detectedTextsCount > 0 && (
        <div className="texts-detected">
          ✓ {detectedTextsCount} texte{detectedTextsCount > 1 ? 's' : ''} détecté
          {detectedTextsCount > 1 ? 's' : ''}
        </div>
      )}
    </div>
  );
};
