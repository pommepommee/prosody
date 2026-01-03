export interface PunctuationConfig {
  period: boolean;
  comma: boolean;
  question: boolean;
  exclamation: boolean;
  colon: boolean;
  semicolon: boolean;
  ellipsis: boolean;
}

interface PunctuationSettingsProps {
  config: PunctuationConfig;
  onChange: (config: PunctuationConfig) => void;
}

export const PunctuationSettings = ({ config, onChange }: PunctuationSettingsProps) => {
  const handleChange = (key: keyof PunctuationConfig) => {
    onChange({
      ...config,
      [key]: !config[key],
    });
  };

  const handleSelectAll = () => {
    onChange({
      period: true,
      comma: true,
      question: true,
      exclamation: true,
      colon: true,
      semicolon: true,
      ellipsis: true,
    });
  };

  const handleDeselectAll = () => {
    onChange({
      period: false,
      comma: false,
      question: false,
      exclamation: false,
      colon: false,
      semicolon: false,
      ellipsis: false,
    });
  };

  const punctuationOptions = [
    { key: 'period' as const, label: 'Point (.)', symbol: '↘' },
    { key: 'comma' as const, label: 'Virgule (,)', symbol: '▶' },
    { key: 'question' as const, label: "Point d'interrogation (?)", symbol: '↗' },
    { key: 'exclamation' as const, label: "Point d'exclamation (!)", symbol: '➔ ↗ ↘' },
    { key: 'colon' as const, label: 'Deux points (:)', symbol: '▶' },
    { key: 'semicolon' as const, label: 'Point-virgule (;)', symbol: '➔' },
    { key: 'ellipsis' as const, label: 'Points de suspension (...)', symbol: '➔' },
  ];

  return (
    <div className="punctuation-settings">
      <h2>Annotations à appliquer</h2>

      {/* Boutons de sélection */}
      <div className="selection-buttons">
        <button onClick={handleSelectAll} className="btn-secondary">
          Tout sélectionner
        </button>
        <button onClick={handleDeselectAll} className="btn-secondary">
          Tout désélectionner
        </button>
      </div>

      {/* Liste des checkboxes */}
      <div className="checkbox-list">
        {punctuationOptions.map(({ key, label, symbol }) => (
          <label key={key} className="checkbox-item">
            <input
              type="checkbox"
              checked={config[key]}
              onChange={() => handleChange(key)}
            />
            <span className="checkbox-label">
              {label} → <span className="symbol-preview">{symbol}</span>
            </span>
          </label>
        ))}
      </div>
    </div>
  );
};
