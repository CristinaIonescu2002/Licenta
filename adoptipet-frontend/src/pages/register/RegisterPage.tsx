import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

import './RegisterPage.css';
import './../login/LoginPage.css';

interface Props {
  setToastMessage: (msg: string) => void;
}

const RegisterPage: React.FC<Props> = ({ setToastMessage }) => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    hasShelter: false,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleRegister = async () => {
    if (formData.password !== formData.confirmPassword) {
      setToastMessage('Parolele nu coincid.');
      return;
    }

    try {

      if (!formData.username?.trim()) {
        throw new Error('Username-ul trebuie completat.');
      }

      if (!formData.email?.trim()) {
        throw new Error('Emailul trebuie completat.');
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        throw new Error('Email-ul nu este valid.');
      }

      if (!formData.password?.trim()) {
        throw new Error('Parolă trebuie completat.');
      }

      await axios.post('http://localhost:8080/api/auth/register', {
        username: formData.username,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        hasShelter: formData.hasShelter,
      });

      setToastMessage('Cont creat cu succes!');
      navigate('/');

    } catch (error: any) {
      if (error.response?.data) {
        setToastMessage(error.response.data.error_message || 'A apărut o eroare la înregistrare.');
      } else if (error.message) {
        setToastMessage(error.message);
      } else {
        setToastMessage('Eroare de rețea sau server inactiv.');
      }
    }
  };

  return (
    <div className="register-container">
      <div className="register-box">
        <h2>Înregistrare</h2>
        <div className="form-group">
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            required
            placeholder=" " // truc important pentru a activa efectul
          />
          <label className={formData.username ? 'filled' : ''}>
            Username <span className="required">*</span>
          </label>
        </div>
        <div className="form-group">
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            required
            placeholder=" "
          />
          <label className={formData.firstName ? 'filled' : ''}>Prenume</label>
        </div>
        <div className="form-group">
          <input
            type="text"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            required
            placeholder=" "
          />
          <label className={formData.lastName ? 'filled' : ''}>Nume</label>
        </div>
        <div className="form-group">
          <input
            type="text"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            placeholder=" "
          />
          <label className={formData.email ? 'filled' : ''}>
            Email <span className="required">*</span>
          </label>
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
          <label className={formData.password ? 'filled' : ''}>
            Parolă <span className="required">*</span>
          </label>
        </div>
        <div className="form-group">
          <input
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
            placeholder=" "
          />
          <label className={formData.confirmPassword ? 'filled' : ''}>
            Confirmare parolă <span className="required">*</span>
          </label>
        </div>

        <div className="checkbox-row">
          <label htmlFor="shelter">Atribuie adăpost?</label>
          <input type="checkbox" id="shelter" name="hasShelter" onChange={handleChange} />
        </div>

        <button className="register-btn" onClick={handleRegister}>Crează cont</button>
        <button className="back-btn" onClick={() => navigate('/')}>Înapoi la Login</button>
      </div>

      {/* Fundal decorativ */}
      <img src="/paw.png" className="paw paw-1" alt="paw" />
      <img src="/paw.png" className="paw paw-2" alt="paw" />
      <img src="/paw.png" className="paw paw-3" alt="paw" />
      <img src="/paw.png" className="paw paw-4" alt="paw" />
      <img src="/paw.png" className="paw paw-5" alt="paw" />
      <img src="/paw.png" className="paw paw-6" alt="paw" />
    </div>
  );
};

export default RegisterPage;
