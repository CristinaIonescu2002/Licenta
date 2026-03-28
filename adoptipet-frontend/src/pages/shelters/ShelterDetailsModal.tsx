import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { MapPin, Phone, Mail, Building, FileText } from 'lucide-react';

interface Shelter {
    id: string;
    name: string;
    email: string;
    address: string;
    telephone: string;
    description: string;
}

interface Props {
    shelterId: string;
    onClose: () => void;
    setToastMessage: (msg: string) => void;
    fetchShelters: () => void;
}

const ShelterDetailsModal: React.FC<Props> = ({ shelterId, onClose, setToastMessage, fetchShelters }) => {
    const [shelter, setShelter] = useState<Shelter | null>(null);
    const [editedShelter, setEditedShelter] = useState<Shelter | null>(null);
    const [loading, setLoading] = useState(true);
    const [editMode, setEditMode] = useState(false);
    const loggedInUser = JSON.parse(localStorage.getItem('user') || '{}');

    const fetchShelterDetails = async () => {
        const token = localStorage.getItem('token');
        try {
            const response = await axios.get(`http://localhost:8080/api/shelters/by-id/${shelterId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            setShelter(response.data);
            setEditedShelter(response.data);
        } catch (error: any) {
            if (error.response?.data) {
                setToastMessage(error.response.data.error_message || 'Eroare la încărcarea adăpostului.');
            } else {
                setToastMessage('Eroare de rețea sau server inactiv.');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchShelterDetails();
    }, [shelterId]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        if (editedShelter) {
            setEditedShelter(prev => prev ? { ...prev, [name]: value } : null);
        }
    };

    const handleSave = async () => {
        const token = localStorage.getItem('token');
        try {
            await axios.put(`http://localhost:8080/api/shelters/update/${shelterId}`, {
                nume: editedShelter?.name || '',
                adresa: editedShelter?.address || '',
                telefon: editedShelter?.telephone || '',
                email: editedShelter?.email || '',
                descriere: editedShelter?.description || ''
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            setToastMessage('Adăpost actualizat cu succes.');
            setShelter(editedShelter);
            fetchShelterDetails();
            setEditMode(false);
            fetchShelters();
        } catch (error: any) {
            setToastMessage('Eroare la actualizarea adăpostului.');
        }
    };

    if (loading) {
        return (
            <div className="modal-overlay">
                <div className="modal-content">
                    <p>Se încarcă detaliile...</p>
                </div>
            </div>
        );
    }

    if (!shelter) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: "40%" }}>
                <button className="close-button-modal right" onClick={onClose}>
                    <span className='close-button-modal-text'>x</span>
                </button>

                {editMode ? (
                    <>
                        <h3>Editare adăpost</h3>

                        <div className="form-group">
                            <input
                                type="text"
                                name="name"
                                value={editedShelter?.name || ''}
                                onChange={handleChange}
                                required
                                placeholder=" "
                            />
                            <label className={editedShelter?.name ? 'filled' : ''}>Nume</label>
                        </div>

                        <div className="form-group">
                            <input
                                type="text"
                                name="email"
                                value={editedShelter?.email || ''}
                                onChange={handleChange}
                                required
                                placeholder=" "
                            />
                            <label className={editedShelter?.email ? 'filled' : ''}>Email</label>
                        </div>

                        <div className="form-group">
                            <input
                                type="text"
                                name="address"
                                value={editedShelter?.address || ''}
                                onChange={handleChange}
                                required
                                placeholder=" "
                            />
                            <label className={editedShelter?.address ? 'filled' : ''}>Adresă</label>
                        </div>

                        <div className="form-group">
                            <input
                                type="text"
                                name="telephone"
                                value={editedShelter?.telephone || ''}
                                onChange={handleChange}
                                required
                                placeholder=" "
                            />
                            <label className={editedShelter?.telephone ? 'filled' : ''}>Telefon</label>
                        </div>

                        <div className="form-group">
                            <textarea
                                className="contact-input-form"
                                name="description"
                                value={editedShelter?.description || ''}
                                onChange={handleChange}
                                rows={3}
                                required
                                placeholder=" "
                                style={{ width: '100%' }}
                            />
                            <label className={editedShelter?.description ? 'filled' : ''}>Descriere</label>
                        </div>

                        <div className="modal-actions">
                            <button className="edit-modal-btn"
                                onClick={handleSave}
                                style={{ marginRight: 10 }}
                            >Salvează</button>
                            <button className="purple-btn-close" onClick={() => setEditMode(false)}>Anulează</button>
                        </div>
                    </>
                ) : (
                    <>
                        <h3>Detalii adăpost</h3>
                        <div style={{gap: 5, display: "flex", flexDirection: "column"}}>
                            <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                <div className="bg-[#4e3b61] p-2 rounded-lg styleIcons">
                                    <Building className="w-5 h-5 text-white" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-[#3c2c47] font-medium">Nume adăpost: {shelter.name}</p>
                                    <p className="text-sm font-medium text-black/70 mb-1">{shelterId}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                <div className="bg-[#4e3b61] p-2 rounded-lg styleIcons">
                                    <Mail className="w-5 h-5 text-white" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-black/70 mb-1">Email</p>
                                    <p className="text-[#3c2c47] font-medium">{shelter.email}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                <div className="bg-[#4e3b61] p-2 rounded-lg styleIcons">
                                    <MapPin className="w-5 h-5 text-white" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-black/70 mb-1">Adresă</p>
                                    <p className="text-[#3c2c47] font-medium">{shelter.address}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                <div className="bg-[#4e3b61] p-2 rounded-lg styleIcons">
                                    <Phone className="w-5 h-5 text-white" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-black/70 mb-1">Telefon</p>
                                    <p className="text-[#3c2c47] font-medium">{shelter.telephone}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                <div className="bg-[#4e3b61] p-2 rounded-lg styleIcons">
                                    <FileText className="w-5 h-5 text-white" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-black/70 mb-1">Descriere</p>
                                    <p className="text-[#3c2c47] font-medium">{shelter.description}</p>
                                </div>
                            </div>
                        </div>

                        {loggedInUser?.role?.name === 'ADMIN' && (
                            <>
                                <button className="edit-modal-btn" onClick={() => setEditMode(true)}>Editare</button>
                            </>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default ShelterDetailsModal;
