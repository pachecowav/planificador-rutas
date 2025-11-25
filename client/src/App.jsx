import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import './i18n'; 
import Mapa from './Mapa'
import Login from './Login' // <--- Importamos Login
import LanguageSelector from './LanguageSelector'
import './App.css'

function App() {
  const { t } = useTranslation();
  const [user, setUser] = useState(null); // Estado para el usuario conectado

  // Verificar si hay sesión guardada en localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('usuario_app');
    if (savedUser) {
        setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('usuario_app', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('usuario_app');
    // Al hacer logout, el mapa se desmonta y los datos RAM del invitado se pierden. Perfecto.
  };

  return (
    <div style={{ width: '100%', minHeight: '100vh', margin: 0, padding: 0, overflowX: 'hidden' }}>
      
      <LanguageSelector />

      {!user ? (
        // SI NO HAY USUARIO -> MOSTRAR LOGIN
        <Login onLogin={handleLogin} />
      ) : (
        // SI HAY USUARIO -> MOSTRAR MAPA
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
                <span style={{display: 'block', color: '#666', fontSize: '0.9em', marginBottom: '5px'}}>
                    {user.name}
                </span>
                <button 
                    onClick={handleLogout}
                    style={{
                        padding: '5px 10px', 
                        background: '#e74c3c', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.8em'
                    }}>
                    {t('logout')}
                </button>
            </div>
            </header>
            
            {/* Pasamos el usuario al mapa para que decida si guarda en BD o RAM */}
            <Mapa user={user} />
        </div>
      )}
    </div>
  )
}

export default App