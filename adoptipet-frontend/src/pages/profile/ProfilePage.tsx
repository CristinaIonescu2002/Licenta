import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './ProfilePage.css';

interface Role {
  id: number;
  name: string;
}

interface User {
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
}

interface Props {
  setToastMessage: (msg: string) => void;
}

const ProfilePage: React.FC<Props> = ({ setToastMessage }) => {
  const [user, setUser] = useState<User | null>(null);
  const [editedUser, setEditedUser] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      setEditedUser(parsedUser);
    }
  }, []);

  const handleLogout = () => {
    const confirmLogout = window.confirm('Sigur vrei să te deloghezi?');

    if (confirmLogout) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/'); // sau '/home'
    }
  };

  const handleEdit = () => setIsEditing(true);

  const handleCancel = () => {
    setIsEditing(false);
    setEditedUser(user); // revine la valorile originale
  };

  const handleSave = async () => {
    if (!editedUser) return;

    const token = localStorage.getItem('token');
    if (!token) {
      setToastMessage('Nu ești autentificat!');
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {

      if (!editedUser.email?.trim()) {
        throw new Error('Email-ul trebuie completat.');
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(editedUser.email)) {
        throw new Error('Email-ul nu este valid.');
      }
      const res = await fetch('http://localhost:8080/api/user/update', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editedUser)
      });

      if (res.ok) {
        setUser(editedUser);
        localStorage.setItem('user', JSON.stringify(editedUser));
        setIsEditing(false);
        setToastMessage('Profil actualizat cu succes!');
      } else {
        const error = await res.text();
        setToastMessage(`Eroare la actualizare: ${error}!`);
      }
    } catch (error: any) {
      if (error.response?.data) {
        setToastMessage(error.response.data.error_message || 'Eroare la conexiune cu serverul..');
      } else if (error.message) {
        setToastMessage(error.message);
      } else {
        setToastMessage('Eroare de rețea sau server inactiv.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field: keyof User, value: string) => {
    if (!editedUser) return;
    setEditedUser({ ...editedUser, [field]: value });
  };

  return (
    <div className="profile-container">
      <div className="profile-box">
        <div className="main-profile-box">
          <div className="left-box">
            <img src="/dog-cat-icon.png" alt="Avatar" className="profile-avatar" />
            {!isEditing ? (
              <button className="edit-btn" onClick={handleEdit}>Editează datele</button>
            ) : (
              <div>
                <button className="save-btn" onClick={handleSave}>Save</button>
                <button className="cancel-btn" onClick={handleCancel}>Renunță</button>
              </div>
            )}
          </div>
          <div className="right-box">
            <h2>Profil user</h2>

            <div className="profile-field">
              <label>Username</label>
              <input
                className={''}
                value={editedUser?.username || ''}
                readOnly={!isEditing}
                onChange={(e) => handleChange('username', e.target.value)}
              />
            </div>

            <div className="profile-field">
              <label>Prenume</label>
              <input
                className={isEditing ? 'editable' : ''}
                value={editedUser?.firstName || ''}
                readOnly={!isEditing}
                onChange={(e) => handleChange('firstName', e.target.value)}
              />
            </div>

            <div className="profile-field">
              <label>Nume</label>
              <input
                className={isEditing ? 'editable' : ''}
                value={editedUser?.lastName || ''}
                readOnly={!isEditing}
                onChange={(e) => handleChange('lastName', e.target.value)}
              />
            </div>

            <div className="profile-field">
              <label>Email</label>
              <input
                className={isEditing ? 'editable' : ''}
                value={editedUser?.email || ''}
                readOnly={!isEditing}
                onChange={(e) => handleChange('email', e.target.value)}
              />
            </div>
          </div>
        </div>

        {user?.role?.name === 'ADAPOST' && (
          <div className="profile-actions">
            <button className="purple-btn"
              onClick={() => navigate(`/animals?search=${user?.username}`)}>
              Animalele mele
            </button>
            <button className="purple-btn"
              onClick={() => navigate(`/my-shelter`)}>
              Adăpostul meu
            </button>
          </div>
        )}

        {user?.role?.name !== 'ADAPOST' && (
          <button className="purple-simple-btn"
            onClick={() => navigate(`/animals?search=${user?.username}`)}>
            Animalele mele
          </button>
        )}
      </div>

      {/* Labute decorative */}
      <img src="/paw.png" className="paw paw1" alt="paw" />
      <img src="/paw.png" className="paw paw2" alt="paw" />
      <img src="/paw.png" className="paw paw3" alt="paw" />
      <img src="/paw.png" className="paw paw4" alt="paw" />
      <img src="/paw.png" className="paw paw5" alt="paw" />
      <img src="/paw.png" className="paw paw6" alt="paw" />
    </div>
  );
};

export default ProfilePage;
