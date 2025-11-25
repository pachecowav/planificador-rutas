import { useState } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next'; // <--- Importamos el traductor
import './Mapa.css'; 

function Login({ onLogin }) {
  const { t } = useTranslation(); // <--- Hook de traducción
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const res = await axios.post('http://localhost:3000/api/login', { username, password });
      onLogin(res.data);
    } catch (err) {
      setError(t('login.error_credentials')); // Error traducido
    }
  };

  return (
    <div style={{
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh', 
      background: 'var(--bg-body)' 
    }}>
      <div style={{
        background: 'var(--bg-panel)', 
        padding: '40px', 
        borderRadius: '10px', 
        width: '300px',
        textAlign: 'center',
        boxShadow: '0 4px 10px var(--shadow)',
        border: '1px solid var(--border-color)'
      }}>
        <h2 style={{color: 'var(--text-primary)'}}>{t('login.title')}</h2>
        
        <form onSubmit={handleSubmit} style={{display: 'flex', flexDirection: 'column', gap: '15px'}}>
          <input 
            type="text" 
            className="input-dark" 
            placeholder={t('login.username_ph')}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <input 
            type="password" 
            className="input-dark" 
            placeholder={t('login.password_ph')} 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          
          {error && <p style={{color: 'var(--accent-red)', margin: 0}}>{error}</p>}

          <button type="submit" style={{
            padding: '10px', 
            background: 'var(--accent-green)', 
            color: 'white', 
            border: 'none', 
            borderRadius: '5px', 
            cursor: 'pointer',
            fontWeight: 'bold'
          }}>
            {t('login.submit_btn')}
          </button>
        </form>

        <div style={{marginTop: '20px', fontSize: '0.85em', color: 'var(--text-secondary)', borderTop: '1px solid var(--border-color)', paddingTop: '10px'}}>
          <p><strong>{t('login.hint_title')}</strong><br/>{t('login.hint_user')}<br/>{t('login.hint_pass')}</p>
        </div>
      </div>
    </div>
  );
}

export default Login;