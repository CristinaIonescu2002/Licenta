import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './ShelterProfilePage.css';
import '../Reusable.css';

interface Shelter {
    id: string;
    name: string;
    email: string;
    address: string;
    telephone: string;
    description: string;
}

interface Props {
    setToastMessage: (msg: string) => void;
}

const ShelterProfilePage: React.FC<Props> = ({ setToastMessage }) => {
    const [shelter, setShelter] = useState<Shelter | null>(null);
    const [editedShelter, setEditedShelter] = useState<Shelter | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const navigate = useNavigate();
    const loggedInUser = JSON.parse(localStorage.getItem('user') || '{}');

    useEffect(() => {
        const fetchShelter = async () => {
            const token = localStorage.getItem('token');
            const storedUser = localStorage.getItem('user');
            if (!token || !storedUser) return;

            try {
                const response = await fetch(`http://localhost:8080/api/shelters/by-user/${loggedInUser.id}`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.ok) {
                    const shelterData = await response.json();
                    setShelter(shelterData);
                    setEditedShelter(shelterData);
                } else {
                    const error = await response.text();
                    setMessage(`Eroare la încărcare: ${error}`);
                }
                
            } catch (error: any) {
                if (error.response?.data) {
                    setToastMessage(error.response.data.error_message || 'Eroare la conexiune cu serverul.');
                } else if (error.message) {
                    setToastMessage(error.message);
                } else {
                    setToastMessage('Eroare de rețea sau server inactiv.');
                }
            }
        };

        fetchShelter();
    }, []);

    const handleEdit = () => setIsEditing(true);

    const handleCancel = () => {
        setIsEditing(false);
        setEditedShelter(shelter);
    };

    const handleSave = async () => {
        if (!editedShelter) return;

        const token = localStorage.getItem('token');
        if (!token) {
            setToastMessage('Nu ești autentificat!');
            return;
        }

        setIsLoading(true);
        setMessage(null);

        try {
            const payload = {
                nume: editedShelter.name,
                adresa: editedShelter.address,
                telefon: editedShelter.telephone,
                email: editedShelter.email,
                descriere: editedShelter.description
            };

            const res = await fetch(`http://localhost:8080/api/shelters/updateByOwner/${editedShelter.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                setShelter(editedShelter);
                setIsEditing(false);
                setMessage('✔️ Profil actualizat cu succes!');
            } else {
                const error = await res.text();
                setMessage(`Eroare la actualizare: ${error}`);
            }
        } catch (error: any) {
            if (error.response?.data) {
                setToastMessage(error.response.data.error_message || '.');
            } else {
                setToastMessage('Eroare la conexiune cu serverul.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (field: keyof Shelter, value: string) => {
        if (!editedShelter) return;
        setEditedShelter({ ...editedShelter, [field]: value });
    };

    return (
        <div className="shelter-profile-container">

            <img src="/paw.png" className="paw paw1" alt="paw" />
            <img src="/paw.png" className="paw paw2" alt="paw" />
            <img src="/paw.png" className="paw paw3" alt="paw" />
            <img src="/paw.png" className="paw paw4" alt="paw" />
            <img src="/paw.png" className="paw paw5" alt="paw" />
            <img src="/paw.png" className="paw paw6" alt="paw" />

            <div className="shelter-profile-box">
                <div className="shelter-main-profile-box">
                    <div className="left-box">
                        <img src="/shelter.png" alt="Avatar" className="shelter-profile-avatar" />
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
                        <h2>Profil adăpost</h2>

                        <div className="shelter-profile-field">
                            <label>Nume</label>
                            <input
                                className={isEditing ? 'editable' : ''}
                                value={editedShelter?.name || ''}
                                readOnly={!isEditing}
                                onChange={(e) => handleChange('name', e.target.value)}
                            />
                        </div>

                        <div className="shelter-profile-field">
                            <label>Email</label>
                            <input
                                className={isEditing ? 'editable' : ''}
                                value={editedShelter?.email || ''}
                                readOnly={!isEditing}
                                onChange={(e) => handleChange('email', e.target.value)}
                            />
                        </div>
                        <div className="shelter-profile-field">
                            <label>Phone</label>
                            <input
                                className={isEditing ? 'editable' : ''}
                                value={editedShelter?.telephone || ''}
                                readOnly={!isEditing}
                                onChange={(e) => handleChange('telephone', e.target.value)}
                            />
                        </div>

                    </div>
                </div>
                <div style={{ marginTop: -20, paddingRight: 10 }}>
                    <div className="shelter-profile-field">
                        <label>Adresă</label>
                        <input
                            className={isEditing ? 'editable' : ''}
                            value={editedShelter?.address || ''}
                            readOnly={!isEditing}
                            onChange={(e) => handleChange('address', e.target.value)}
                        />
                    </div>
                    <div className="shelter-profile-field">
                        <label>Descriere</label>
                        <textarea
                            className={isEditing ? 'editable' : ''}
                            rows={4}
                            value={editedShelter?.description || ''}
                            onChange={(e) => handleChange('description', e.target.value)}
                        />
                    </div>
                </div>

                <div className="shelter-profile-actions">
                    <button className="shelter-purple-btn"
                        onClick={() => navigate(`/animals?search=${shelter?.name}`)}>
                        Animalele mele
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ShelterProfilePage;
