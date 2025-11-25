import { useEffect, useState } from 'react'
import axios from 'axios'
import { useTranslation } from 'react-i18next'
import './i18n'; 
import Mapa from './Mapa'
import LanguageSelector from './LanguageSelector'
import './App.css'

function App() {
  const { t } = useTranslation();
  
  // Como quitamos el Login, el usuario es fijo
  const user = { name: "Admin Benjamin" };

  return (
    // CAMBIO CLAVE: Quitamos 'maxWidth: 800px' y ponemos width: 100%
    <div style={{ width: '100%', minHeight: '100vh', margin: 0, padding: 0, overflowX: 'hidden' }}>
      
      {/* Selector de idioma flotante */}
      <LanguageSelector />

      <div style={{ padding: '20px' }}>
        <header style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            marginBottom: '10px',
            paddingBottom: '10px',
            borderBottom: '1px solid #ccc'
        }}>
          <div>
            <h1 style={{margin: 0, fontSize: '1.8rem'}}>🚇 {t('title')}</h1>
            <p style={{margin: 0, color: '#666'}}>{t('subtitle')}</p>
          </div>
          <div style={{textAlign: 'right'}}>
            <small style={{display: 'block', color: '#666'}}>{t('welcome')}</small>
            <strong style={{color: '#2c3e50'}}>{user.name}</strong>
          </div>
        </header>
        
        {/* Aquí cargamos el Mapa que ya tiene su propio diseño grid ancho */}
        <Mapa />
      </div>

    </div>
  )
}

export default App