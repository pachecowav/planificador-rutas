import { useEffect, useState } from 'react'
import axios from 'axios'
import { useTranslation } from 'react-i18next'
import './i18n'; // Importamos la configuración de idiomas
import Mapa from './Mapa'
import LanguageSelector from './LanguageSelector'
import './App.css'

function App() {
  const { t } = useTranslation(); // Hook para traducir
  const [rutas, setRutas] = useState([])
  
  // USUARIO FALSO (Ya no pedimos login, asumimos que ya entró)
  const user = { name: "Admin Benjamin" };

  useEffect(() => {
    fetchRutas();
  }, [])

  const fetchRutas = async () => {
    try {
      const res = await axios.get('http://localhost:3000/api/routes');
      setRutas(res.data.data);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="container" style={{maxWidth: '800px', margin: '0 auto', padding: '20px', position: 'relative'}}>
      
      {/* 1. SELECTOR DE IDIOMAS (Esquina superior izquierda) */}
      <LanguageSelector />

      <header style={{textAlign: 'center', marginBottom: '30px', marginTop: '40px'}}>
        <h1>🚇 {t('title')}</h1>
        <p>{t('subtitle')}</p>
        <small style={{color: '#666'}}>{t('welcome')}</small>
      </header>
      
      <section>
        <h2>{t('map_section')}</h2>
        <Mapa rutas={rutas} />
      </section>

      <section style={{marginTop: '30px'}}>
        <h2>{t('routes_section')}</h2>
        <div className="lista-rutas" style={{display: 'grid', gap: '15px'}}>
          {rutas.map((ruta) => (
            <div key={ruta.id} style={{background: '#f9f9f9', padding: '15px', borderRadius: '8px', borderLeft: `5px solid ${ruta.type === 'METRO' ? '#e74c3c' : '#3498db'}`}}>
                <h3>{ruta.name}</h3>
                <p>
                  <strong>{t('origin')}:</strong> {ruta.origin} <br/>
                  <strong>{t('destination')}:</strong> {ruta.destination}
                </p>
                <span style={{background: '#ddd', padding: '2px 8px', borderRadius: '12px', fontSize: '0.8em'}}>
                  {t('frequency', { count: ruta.frequency_min })}
                </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default App