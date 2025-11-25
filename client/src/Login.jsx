import { useState } from 'react';
import axios from 'axios';

function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      // Petición POST al backend que creamos antes
      const response = await axios.post('http://localhost:3000/api/login', {
        email,
        password
      });

      // Si es exitoso, guardamos el token (carnet digital)
      const data = response.data;
      localStorage.setItem('token', data.accessToken);
      localStorage.setItem('user', JSON.stringify(data));
      
      // Avisamos a la App principal que ya entramos
      onLogin(data);
      
    } catch (err) {
      setError('Credenciales incorrectas o error de servidor');
      console.error(err);
    }
  };

  return (
    <div style={{maxWidth: '300px', margin: '100px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px'}}>
      <h2>🔐 Iniciar Sesión</h2>
      <form onSubmit={handleSubmit}>
        <div style={{marginBottom: '10px'}}>
          <label>Email:</label>
          <input 
            type="email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{width: '100%', padding: '8px', marginTop: '5px'}}
            placeholder="admin@uai.cl"
          />
        </div>
        <div style={{marginBottom: '10px'}}>
          <label>Contraseña:</label>
          <input 
            type="password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{width: '100%', padding: '8px', marginTop: '5px'}}
            placeholder="admin123"
          />
        </div>
        {error && <p style={{color: 'red', fontSize: '0.9em'}}>{error}</p>}
        <button type="submit" style={{width: '100%', padding: '10px', background: '#007bff', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer'}}>
          Entrar
        </button>
      </form>
      <p style={{fontSize: '0.8em', color: '#666', marginTop: '10px'}}>
        Tip: Usa <b>admin@uai.cl</b> y <b>admin123</b>
      </p>
    </div>
  );
}

export default Login;