import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../../services/authService';
import ForgotPasswordModal from './ForgotPasswordModal';

import './LoginPage.css';

interface Props {
  setToastMessage: (msg: string) => void;
}

const LoginPage: React.FC<Props> = ({ setToastMessage }) => {
  const navigate = useNavigate();
  const [showForgotModal, setShowForgotModal] = useState(false);

  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLogin = async () => {
    try {
      const response = await login({
        username: formData.username,
        password: formData.password,
      });

      localStorage.setItem('token', response.token); // salvezi tokenul
      setToastMessage('Login reușit!');
      navigate('/home');
    } catch (error: any) {
      if (error.response?.data) {
        setToastMessage(error.response.data.error_message || 'Autentificare eșuată. Verifică datele.');
      } else {
        setToastMessage('Eroare de rețea sau server inactiv.');
      }
    }
  };

  return (
    <div className="login-container">
      <div className="left-side">
        <img src="/logo.png" alt="AdoptiPet Logo" className="logo" />
      </div>

      <div className="login-box">
        <img src="/animaluteLogin.png" alt="Animale" className="animal-image" />

        <h2>Autentificare</h2>

        <div className="form-group">
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            required
            placeholder=" "
          />
          <label className={formData.username ? 'filled' : ''}>Username</label>
        </div>

        <div className="form-group">
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            placeholder=" "
          />
          <label className={formData.password ? 'filled' : ''}>Parolă</label>
        </div>

        <button className="login-btn" onClick={handleLogin}>
          Intră în cont
        </button>

        <p className="forgot" style={{ textDecoration: 'underline' }} onClick={() => setShowForgotModal(true)}>Ai uitat parola?</p>
        <p className="register" style={{ marginTop: 20 }}>Nu ai cont?</p>
        <button className="create-btn" onClick={() => navigate('/register')}>
          Crează cont
        </button>
      </div>
      {showForgotModal && (
        <ForgotPasswordModal
          onClose={() => setShowForgotModal(false)}
          setToastMessage={setToastMessage}
        />
      )}
    </div>
  );
};

export default LoginPage;
