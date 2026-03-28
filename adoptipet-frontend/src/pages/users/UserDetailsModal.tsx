import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Mail, Building, User, Clock, Info } from 'lucide-react';

interface Props {
    userId: string;
    onClose: () => void;
    setToastMessage: (msg: string) => void;
    fetchUsers: () => void;
}

const UserDetailsModal: React.FC<Props> = ({ userId, onClose, setToastMessage, fetchUsers }) => {
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [editMode, setEditMode] = useState(false);
    const [showConfirmDelete, setShowConfirmDelete] = useState(false);
    const [editedUser, setEditedUser] = useState({
        id: '',
        username: '',
        firstName: '',
        lastName: '',
        email: '',
    });

    const loggedInUser = JSON.parse(localStorage.getItem('user') || '{}');

    const fetchUserDetails = async () => {
        const token = localStorage.getItem('token');
        try {
            const response = await axios.get(`http://localhost:8080/api/users/get/${userId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            const fetchedUser = response.data;
            setUser(fetchedUser);
            setEditedUser({
                id: fetchedUser.id,
                username: fetchedUser.username,
                firstName: fetchedUser.firstName,
                lastName: fetchedUser.lastName,
                email: fetchedUser.email,
            });

        } catch (error: any) {
            if (error.response?.data) {
                setToastMessage(error.response.data.error_message || 'Eroare la încărcarea detaliilor utilizatorului.');
            } else {
                setToastMessage('Eroare de rețea sau server inactiv.');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUserDetails();
    }, [userId]);

    const handleEdit = () => setEditMode(true);
    const cancelEdit = () => setEditMode(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setEditedUser(prev => ({ ...prev, [name]: value }));
    };

    const handleSaveEdit = async () => {
        const token = localStorage.getItem('token');
        try {
            if (!editedUser.email?.trim()) {
                throw new Error('Email-ul trebuie completat.');
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(editedUser.email)) {
                throw new Error('Email-ul nu este valid.');
            }

            await axios.put(`http://localhost:8080/api/user/update`, editedUser, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            setToastMessage('Datele au fost actualizate cu succes!');
            setUser((prev: any) => ({ ...prev, ...editedUser }));
            setEditMode(false);
            setTimeout(() => fetchUsers(), 100);
        } catch (error: any) {
            if (error.response?.data) {
                setToastMessage(error.response.data.error_message || 'Eroare la editarea utilizatorului.');
            } else if (error.message) {
                setToastMessage(error.message);
            } else {
                setToastMessage('Eroare la actualizarea utilizatorului.');
            }
        }
    };

    const handleDeleteClick = () => {
        setShowConfirmDelete(true);
    };

    const confirmDelete = async () => {
        const token = localStorage.getItem('token');
        try {
            await axios.delete(`http://localhost:8080/api/users/delete/${userId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            setToastMessage('Utilizatorul a fost șters cu succes.');
            setShowConfirmDelete(false);
            onClose();
            setTimeout(() => fetchUsers(), 100);
            //window.location.reload();
        } catch (error: any) {
            if (error.response?.data) {
                setToastMessage(error.response.data.error_message || 'Eroare la ștergerea utilizatorului.');
            } else {
                setToastMessage('Eroare de rețea sau server inactiv.');
            }
        }
    };

    if (loading) {
        return (
            <div className="modal-overlay">
                <div className="modal-content">
                    <p>Se încarcă detaliile utilizatorului...</p>
                </div>
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="modal-overlay">
            {showConfirmDelete ? (
                <div className="confirm-overlay">
                    <div className="confirm-modal">
                        <p>Sigur vrei să ștergi acest utilizator?</p>
                        <div className="confirm-actions">
                            <button className="red-btn" onClick={confirmDelete}>Da, șterge</button>
                            <button className="purple-btn" onClick={() => setShowConfirmDelete(false)}>Anulează</button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="modal-content" style={{ maxWidth: "40%" }}>
                    <button className="close-button-modal small"
                        onClick={onClose}
                    ><span className='close-button-modal-text'>x</span></button>

                    {editMode ? (
                        <>
                            <h3>Editare utilizator</h3>
                            <div className="form-group">
                                <input type="text" name="firstName" value={editedUser.firstName} onChange={handleChange} />
                                <label className={editedUser.firstName ? 'filled' : ''}>Prenume</label>
                            </div>

                            <div className="form-group">
                                <input type="text" name="lastName" value={editedUser.lastName} onChange={handleChange} />
                                <label className={editedUser.lastName ? 'filled' : ''}>Nume</label>
                            </div>

                            <div className="form-group">
                                <input
                                    type="email"
                                    name="email"
                                    value={editedUser.email}
                                    onChange={handleChange}
                                    required
                                />
                                <label className={editedUser.email ? 'filled' : ''}>
                                    Email <span className="required">*</span>
                                </label>
                            </div>

                            <div className="modal-actions">
                                <button className="edit-modal-btn"
                                    onClick={handleSaveEdit}
                                    style={{ marginRight: 10 }}
                                >Salvează</button>
                                <button className="purple-btn-close"
                                    onClick={cancelEdit}
                                >Anulează</button>
                            </div>
                        </>
                    ) : (
                        <>
                            <h3>Detalii utilizator</h3>

                            <div style={{ gap: 5, display: "flex", flexDirection: "column" }}>
                                <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                    <div className="bg-[#7f6173] p-2 rounded-lg styleIcons">
                                        <User className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-black/70 mb-1">Utilizator:
                                            <span className="text-[#3c2c47] font-medium"> {user.username}</span>
                                        </p>
                                        <p className="font-medium text-black/70 mb-1">Nume:
                                            <span className="text-[#3c2c47] font-medium"> {user.firstName} {user.lastName}</span>
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                    <div className="bg-[#7f6173] p-2 rounded-lg styleIcons">
                                        <Info className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                        {loggedInUser?.role?.name === 'ADMIN' ? (
                                            <>
                                                <p className="font-medium text-black/70 mb-1">Id:
                                                    <span className="text-[#3c2c47] font-medium"> {user.id}</span>
                                                </p>
                                                <p className="font-medium text-black/70 mb-1">Rol:
                                                    <span className="text-[#3c2c47] font-medium"> {user.roleName}</span>
                                                </p>
                                            </>
                                        ) : (
                                            <>
                                                <div className="flex-1">
                                                    <p className="text-sm font-medium text-black/70 mb-1">Rol</p>
                                                    <p className="text-[#3c2c47] font-medium">{user.roleName}</p>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                    <div className="bg-[#7f6173] p-2 rounded-lg styleIcons">
                                        <Mail className="w-5 h-5 text-white" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-black/70 mb-1">Email</p>
                                        <p className="text-[#3c2c47] font-medium">{user.email}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                    <div className="bg-[#7f6173] p-2 rounded-lg styleIcons">
                                        <Clock className="w-5 h-5 text-white" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-black/70 mb-1">Creat la</p>
                                        <p className="text-[#3c2c47] font-medium">{new Date(user.creationTime).toLocaleString('ro-RO')}</p>
                                    </div>
                                </div>
                            </div>

                            {user.hasShelter && user.shelterName && (
                                <>
                                    <div className="bg-white/60 rounded-xl border border-purple-100/5 transition-colors" style={{ gap: 5, display: "flex", flexDirection: "column", padding: 10 }}>
                                        <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                            <div className="bg-[#4e3b61] p-2 rounded-lg" style={{ marginTop: 23 }}>
                                                <Building className="w-5 h-5 text-white" />
                                            </div>
                                            <div className="flex-1">
                                                <p className="text-sm font-medium text-black/70 mb-1">Adăpost asociat</p>
                                                <p className="text-[#3c2c47] font-medium">Nume: {user.shelterName}</p>
                                                <p className="text-[#3c2c47] font-medium">ID: {user.shelterId}</p>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}

                            <div className="modal-actions">
                                {user.id !== loggedInUser.id && (
                                    <button className="delete-modal-btn"
                                        onClick={handleDeleteClick}
                                        style={{ marginRight: 10 }}
                                    >
                                        Ștergere
                                    </button>
                                )}
                                <button className="edit-modal-btn"
                                    onClick={handleEdit}
                                >Editare</button>
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    );
};

export default UserDetailsModal;
