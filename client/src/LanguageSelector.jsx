import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react'; 

const LanguageSelector = () => {
  const { i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    setIsOpen(false); 
  };

  return (
    <div style={{ position: 'absolute', top: '10px', left: '10px', zIndex: 1000 }}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '8px 12px', background: '#2c3e50', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', boxShadow: '0 2px 5px rgba(0,0,0,0.2)' }}
      >
        <Globe size={16} />
        {i18n.language.toUpperCase()} ▼
      </button>

      {isOpen && (
        <div style={{ marginTop: '5px', background: 'white', borderRadius: '5px', overflow: 'hidden', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column' }}>
          <button onClick={() => changeLanguage('es')} style={{ padding: '10px', border: 'none', background: i18n.language === 'es' ? '#e1e1e1' : 'white', cursor: 'pointer', textAlign: 'left' }}>🇪🇸 Español</button>
          <button onClick={() => changeLanguage('en')} style={{ padding: '10px', border: 'none', background: i18n.language === 'en' ? '#e1e1e1' : 'white', cursor: 'pointer', textAlign: 'left' }}>🇺🇸 English</button>
        </div>
      )}
    </div>
  );
};

export default LanguageSelector;  