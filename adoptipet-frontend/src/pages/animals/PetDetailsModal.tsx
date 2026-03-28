import React, { useEffect, useState, useRef, useCallback } from 'react';
import axios from 'axios';
import './PetDetailsModal.css';
import SimpleCarousel from './SimpleCarousel';
import { MapPin, Phone, Mail, Building, User, Clock, BriefcaseMedical, PawPrint, BookOpenText } from 'lucide-react';
import { motion } from "framer-motion";
import ImageCropper from './ImageCropper';


interface Shelter {
    id: string;
    name: string;
    address: string;
    telephone: string;
    email: string;
    description: string;
}

interface User {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    email: string;
    shelter: Shelter;
}

interface MediaFile {
    id: string;
    fileName: string;
    contentType: string;
    url: string;
}

interface Pet {
    id: string;
    name: string;
    description: string;
    behavior: string;
    medicalHistory: string;
    compatibility: string;
    age: string;
    adopted: boolean;
    user: User;
    mediaFiles: MediaFile[];
    profileImage: MediaFile;
}

interface Props {
    petId: string;
    onClose: () => void;
    setToastMessage: (msg: string) => void;
    refreshPets: () => void;
}

const PetDetailsModal: React.FC<Props> = ({ petId, onClose, setToastMessage, refreshPets }) => {
    const [pet, setPet] = useState<Pet | null>(null);
    const [loading, setLoading] = useState(true);
    const [editMode, setEditMode] = useState(false);
    const [editedPet, setEditedPet] = useState({
        nume: '',
        age: '',
        descriere: '',
        isAdopted: false,
        behavior: '',
        medicalHistory: '',
        compatibility: ''
    });
    const [showConfirmDelete, setShowConfirmDelete] = useState(false);
    const [mediaToDelete, setMediaToDelete] = useState<string>("");
    const [deleteType, setDeleteType] = useState<string | null>(null);

    const loggedInUser = JSON.parse(localStorage.getItem('user') || '{}');
    const isOwner = pet?.user?.id === loggedInUser?.id;
    const isAdmin = loggedInUser?.role?.name === 'ADMIN';

    const [showCarouselModal, setShowCarouselModal] = useState(false);
    const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);

    const [showProfileImageModal, setShowProfileImageModal] = useState(false);
    const [isOn, setIsOn] = useState(false);

    const [showCropper, setShowCropper] = useState(false);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);

    const modalRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (modalRef.current) {
            modalRef.current.scrollTop = 0;
        }
    }, [editMode]);

    const fetchPetDetails = async () => {
        const token = localStorage.getItem('token');
        try {
            const response = await axios.get(`http://localhost:8080/api/pets/get/${petId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            setPet(response.data);
            setEditedPet({
                nume: response.data.name,
                age: response.data.age,
                descriere: response.data.description,
                isAdopted: response.data.adopted,
                behavior: response.data.behavior,
                medicalHistory: response.data.medicalHistory,
                compatibility: response.data.compatibility
            });
        } catch (error: any) {
            if (error.response?.data) {
                setToastMessage(error.response.data.error_message || 'Eroare la încărcarea detaliilor animalului.');
            } else {
                setToastMessage('Eroare de rețea sau server inactiv.');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPetDetails();
    }, [petId]);

    const handleDeleteClick = () => {
        setShowConfirmDelete(true);
    };

    const handelConfirmationModalClose = () => {
        setMediaToDelete("");
        setDeleteType(null);
        setShowConfirmDelete(false);
    }

    const confirmDelete = async () => {
        const token = localStorage.getItem('token');
        try {
            await axios.delete(`http://localhost:8080/api/pets/delete/${petId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            setToastMessage('Animalul a fost șters.');
            setTimeout(() => refreshPets(), 100);
            onClose();
        } catch (error: any) {
            if (error.response?.data) {
                setToastMessage(error.response.data.error_message || 'Eroare la ștergerea animalului.');
            } else {
                setToastMessage('Eroare de rețea sau server inactiv.');
            }
        } finally {
            handelConfirmationModalClose();
        }
    };


    const handleEdit = () => {
        setEditMode(true);
    };

    const handleSaveEdit = async () => {
        const token = localStorage.getItem('token');

        try {

            if (!editedPet.nume?.trim()) {
                throw new Error('Numele trebuie completat.');
            }

            if (!editedPet.age?.trim()) {
                throw new Error('Vârsta trebuie completat.');
            }

            if (!editedPet.medicalHistory?.trim()) {
                throw new Error('Istoricul medical trebuie completat.');
            }

            await axios.put(`http://localhost:8080/api/pets/update/${petId}`, editedPet, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            setToastMessage('Modificările au fost salvate.');
            fetchPetDetails();
            setEditMode(false);
            //window.location.reload();
            setTimeout(() => refreshPets(), 100);
        } catch (error: any) {
            if (error.response?.data) {
                setToastMessage(error.response.data.error_message || 'Eroare la salvarea modificărilor.');
            } else if (error.message) {
                setToastMessage(error.message);
            } else {
                setToastMessage('Eroare de rețea sau server inactiv.');
            }
        }
    };

    const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const token = localStorage.getItem('token');
        const file = e.target.files?.[0];
        if (!file) return;

        const maxSize = 100 * 1024 * 1024; // 100MB în bytes

        if (file.size > maxSize) {
            setToastMessage("Fișierul este prea mare. Te rog să alegi un fișier mai mic de 100MB.");
            return;
        }

        const formData = new FormData();
        formData.append('file', file);

        try {
            await axios.post(`http://localhost:8080/api/s3/upload/${petId}`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });
            setToastMessage('Imaginea a fost încărcată.');
            fetchPetDetails();
            //window.location.reload(); // Reîncarcă pentru a vedea noua imagine
            setTimeout(() => refreshPets(), 100);
        } catch (error: any) {
            if (error.response?.data) {
                setToastMessage(error.response.data.error_message || 'Eroare la încărcarea imaginii.');
            } else {
                setToastMessage('Eroare de rețea sau server inactiv.');
            }
        }
    };

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handelProfileImage = async (action: "DELETE" | "UPLOAD", file?: File) => {
        const token = localStorage.getItem('token');
        if (!pet) return;

        try {
            if (action === "DELETE") {
                await axios.delete(`http://localhost:8080/api/media/profile/${pet.profileImage.id}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                setToastMessage("Imaginea de profil a fost ștearsă.");
            } else if (action === "UPLOAD" && file) {
                const formData = new FormData();
                formData.append("file", file);

                await axios.post(`http://localhost:8080/api/s3/upload/profile/${pet.id}`, formData, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    }
                });

                setToastMessage("Imaginea de profil a fost încărcată.");
            }

            await fetchPetDetails();
            setTimeout(() => refreshPets(), 100);
        } catch (error: any) {
            if (error.response?.data) {
                setToastMessage(error.response.data.error_message || 'Eroare la gestionarea imaginii de profil.');
            } else {
                setToastMessage('Eroare de rețea sau server inactiv.');
            }
        } finally {
            handelConfirmationModalClose();
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                setSelectedImage(reader.result as string);
                setShowCropper(true);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleDeleteMediaFile = async (mediaId: string) => {
        const token = localStorage.getItem('token');
        if (!confirmDelete) return;

        try {
            await axios.delete(`http://localhost:8080/api/media/${mediaId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            // Actualizează local lista fără acel fișier
            setPet(prev => prev ? {
                ...prev,
                mediaFiles: prev.mediaFiles.filter(file => file.id !== mediaId)
            } : null);

            setToastMessage("Fisierul a fost ștearsă.");

        } catch (error: any) {
            if (error.response?.data) {
                setToastMessage(error.response.data.error_message || 'A apărut o eroare la ștergerea fișierului.');
            } else {
                setToastMessage('Eroare de rețea sau server inactiv.');
            }
        } finally {
            handelConfirmationModalClose();
        }
    };

    const resetEditedPet = () => {
        if (!pet) return;
        setEditedPet({
            nume: pet.name,
            age: pet.age,
            descriere: pet.description,
            isAdopted: pet.adopted,
            behavior: pet.behavior,
            medicalHistory: pet.medicalHistory,
            compatibility: pet.compatibility
        });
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

    if (!pet) return null;

    return (
        <div className="modal-overlay">
            {showConfirmDelete ? (
                <>
                    <div className="confirm-overlay">
                        <div className="confirm-modal">
                            <p>Sigur vrei să ștergi acest animal?</p>
                            <div className="confirm-actions">
                                <button className="red-btn" onClick={() => {
                                    if (deleteType == "PROFILE") {
                                        handelProfileImage("DELETE");
                                    } else if (deleteType == "MEDIA") {
                                        handleDeleteMediaFile(mediaToDelete);
                                    } else {
                                        confirmDelete();
                                    }
                                }}>Da, șterge</button>
                                <button className="purple-btn" onClick={handelConfirmationModalClose}>Anulează</button>
                            </div>
                        </div>
                    </div>
                </>
            ) : (
                <>
                    <div className="modal-content" ref={modalRef}>
                        {editMode ? (
                            <>
                                <button className="close-button-modal" onClick={() => {
                                    resetEditedPet();
                                    setEditMode(false);
                                }}><span className='close-button-modal-text'>x</span></button>
                        <h3>Editare animal</h3>
                        <div className="toggle-wrapper">
                            <input
                                type="checkbox"
                                id="mediaToggle"
                                checked={isOn}
                                onChange={() => setIsOn(!isOn)}
                            />
                            <label htmlFor="mediaToggle">
                                <motion.div
                                    className="switch"
                                    data-unchecked="Detalii"
                                    data-checked="Fișiere media"
                                    animate={{ x: isOn ? "100%" : "0%" }}
                                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                                >
                                    {isOn ? "Detalii" : "Fișiere media"}
                                </motion.div>
                            </label>
                        </div>

                        {isOn ? (
                            <>
                                <hr />

                                <div className="form-group">
                                    <input
                                        type="text"
                                        name="name"
                                        value={editedPet.nume}
                                        onChange={(e) => setEditedPet({ ...editedPet, nume: e.target.value })}
                                        required
                                        placeholder=" "
                                    />
                                    <label className={editedPet.nume ? 'filled' : ''}>
                                        Nume <span className="required">*</span>
                                    </label>
                                </div>
                                <div className="form-group">
                                    <input
                                        type="text"
                                        name="age"
                                        value={editedPet.age}
                                        onChange={(e) => setEditedPet({ ...editedPet, age: e.target.value })}
                                        required
                                        placeholder=" "
                                    />
                                    <label className={editedPet.age ? 'filled' : ''}>
                                        Vârstă <span className="required">*</span>
                                    </label>
                                </div>
                                <div className="form-group">
                                    <textarea
                                        className="contact-input-form"
                                        style={{ width: '100%' }}
                                        name="description"
                                        placeholder=" "
                                        rows={3}
                                        value={editedPet.descriere}
                                        onChange={(e) => setEditedPet({ ...editedPet, descriere: e.target.value })}
                                    />
                                    <label className={editedPet.descriere ? 'filled' : ''}>Descriere</label>
                                </div>
                                <div className="form-group" >
                                    <textarea
                                        className="contact-input-form"
                                        style={{ width: '100%' }}
                                        name="behavior"
                                        placeholder=" "
                                        rows={3}
                                        value={editedPet.behavior}
                                        onChange={(e) => setEditedPet({ ...editedPet, behavior: e.target.value })}
                                    />
                                    <label className={editedPet.behavior ? 'filled' : ''}>Comportament</label>
                                </div>
                                <div className="form-group">
                                    <textarea
                                        className="contact-input-form"
                                        style={{ width: '100%' }}
                                        name="medicalHistory"
                                        placeholder=" "
                                        rows={3}
                                        value={editedPet.medicalHistory}
                                        required
                                        onChange={(e) => setEditedPet({ ...editedPet, medicalHistory: e.target.value })}
                                    />
                                    <label className={editedPet.medicalHistory ? 'filled' : ''}>
                                        Istoric medical <span className="required">*</span>
                                    </label>
                                </div>
                                <div className="form-group" >
                                    <textarea
                                        className="contact-input-form"
                                        style={{ width: '100%' }}
                                        name="compatibility"
                                        placeholder=" "
                                        rows={3}
                                        value={editedPet.compatibility}
                                        onChange={(e) => setEditedPet({ ...editedPet, compatibility: e.target.value })}
                                    />
                                    <label className={editedPet.compatibility ? 'filled' : ''}>Compatibilitate</label>
                                </div>
                                <div className="checkbox-group">
                                    <input
                                        name="isAdopted"
                                        type="checkbox"
                                        id="adoptedCheckbox"
                                        checked={editedPet.isAdopted}
                                        onChange={(e) => setEditedPet({ ...editedPet, isAdopted: e.target.checked })}
                                    />
                                    <label htmlFor="adoptedCheckbox">Adoptat</label>
                                </div>
                                <div className="modal-actions">
                                    <button className="edit-modal-btn"
                                        onClick={handleSaveEdit}
                                        style={{ marginRight: 10 }}
                                    >Salvează</button>
                                    <button className="purple-btn-close" onClick={() => {
                                        resetEditedPet();
                                        setEditMode(false);
                                    }}>Anulează</button>
                                </div>
                            </>
                        ) : (
                            <>
                                <hr />
                                {/* profileImage */}
                                <div className="profile-image-section">
                                    <div className="profile-image-text">
                                        <h3>Imagine de profil</h3>
                                        <p>Aceasta este poza principală a animalului.</p>
                                        <div className="modal-actions">
                                            <button
                                                onClick={() => {
                                                    if (pet.profileImage) {
                                                        setDeleteType("PROFILE");
                                                        setShowConfirmDelete(true);
                                                    } else {
                                                        fileInputRef.current?.click();
                                                    }
                                                }}
                                                style={{ flex: 1 }}
                                                className={`solved-modal-btn ${pet.profileImage ? 'gray' : 'green'}`}
                                            > {pet.profileImage ? 'Șterge' : 'Adaugă'} imaginea de profil
                                            </button>
                                        </div>
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            style={{ display: 'none' }}
                                            onChange={handleFileChange}
                                            accept="image/*"
                                        />
                                    </div>

                                    <div>
                                        {pet.profileImage ? (
                                            <img
                                                src={pet.profileImage.url}
                                                alt="Imagine de profil"
                                                className="profile-image"
                                                onClick={() => setShowProfileImageModal(true)}
                                                style={{ cursor: 'pointer' }}
                                            />
                                        ) : (
                                            <img
                                                src="/empty_profile.png"
                                                alt="Fără imagine"
                                                className="empty-profile-image"
                                                onClick={() => setShowProfileImageModal(true)}
                                                style={{ cursor: 'pointer' }}
                                            />
                                        )}
                                    </div>
                                </div>

                                <hr />
                                <p style={{ alignSelf: "center" }}><strong>Fișiere atașate</strong></p>
                                {pet.mediaFiles?.length > 0 && (
                                    <>
                                        <div className="media-gallery">
                                            {pet.mediaFiles.map((file, index) => (
                                                <div key={file.id} className="media-item-wrapper">
                                                    <div
                                                        className="media-item"
                                                        onClick={() => {
                                                            setSelectedMediaIndex(index);
                                                            setShowCarouselModal(true);
                                                        }}
                                                    >
                                                        {file.contentType.startsWith('image') ? (
                                                            <img src={file.url} alt={file.fileName} className="media-image" />
                                                        ) : file.contentType.startsWith('video') ? (
                                                            <video className="media-video">
                                                                <source src={file.url} type={file.contentType} />
                                                            </video>
                                                        ) : null}
                                                    </div>

                                                    {(isOwner || isAdmin) && file.id !== pet.profileImage?.id && (
                                                        <button
                                                            className="delete-media-btn"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setMediaToDelete(file.id);
                                                                setDeleteType("MEDIA");
                                                                setShowConfirmDelete(true);
                                                            }}
                                                        >
                                                            Șterge
                                                        </button>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </>
                                )}

                                <div style={{ alignSelf: "center" }}>
                                    <label className="purple-btn-close" style={{ textAlign: "center", width: "fit-content" }}>
                                        Încarcă fișiere media
                                        <input
                                            type="file"
                                            accept="image/*,video/*"
                                            style={{ display: 'none' }}
                                            onChange={handleUploadFile}
                                        />
                                    </label>
                                    <label>

                                    </label>
                                </div>
                            </>
                        )}
                    </>
                    ) : (
                    <>
                        <button className="close-button-modal" onClick={onClose}><span className='close-button-modal-text'>x</span></button>
                        <h3>{pet.name}</h3>

                        <hr />
                        {/* profileImage */}
                        <div className="profile-image-section">
                            <div className="profile-image-text">
                                <h3>Imagine de profil</h3>
                                <p>Aceasta este poza principală a animalului.</p>
                                <p>(poate fi schimbată la editare)</p>
                            </div>

                            <div>
                                {pet.profileImage ? (
                                    <img
                                        src={pet.profileImage.url}
                                        alt="Imagine de profil"
                                        className="profile-image"
                                        onClick={() => setShowProfileImageModal(true)}
                                        style={{ cursor: 'pointer' }}
                                    />
                                ) : (
                                    <img
                                        src="/empty_profile.png"
                                        alt="Fără imagine"
                                        className="empty-profile-image"
                                        onClick={() => setShowProfileImageModal(true)}
                                        style={{ cursor: 'pointer' }}
                                    />
                                )}
                            </div>
                        </div>
                        <hr />

                        {pet.mediaFiles?.length > 0 && (
                            <>
                                <div className="media-gallery">
                                    {pet.mediaFiles.map((file, index) => (
                                        <div key={file.id} className="media-item" onClick={() => {
                                            setSelectedMediaIndex(index);
                                            setShowCarouselModal(true);
                                        }}>
                                            {file.contentType.startsWith('image') ? (
                                                <img src={file.url} alt={file.fileName} className="media-image" />
                                            ) : file.contentType.startsWith('video') ? (
                                                <video controls className="media-video">
                                                    <source src={file.url} type={file.contentType} />
                                                    Browserul tău nu suportă redarea video.
                                                </video>
                                            ) : null}
                                        </div>
                                    ))}
                                </div>
                                <hr />
                            </>
                        )}

                        <div className='custom-display-data'>
                            <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                <div className="bg-[#9b6e8e] p-2 rounded-lg">
                                    <PawPrint className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <div className="flex-1">
                                        {isAdmin ? (
                                            <>
                                                <p className="text-[#3c2c47] font-medium">Id animal: {pet.id}</p>
                                                <p className="text-[#3c2c47] font-medium">Vârstă: {pet.age}</p>
                                                <p className="text-[#3c2c47] font-medium">Adoptat: {pet.adopted ? 'DA' : 'NU'}</p>

                                            </>
                                        ) : (
                                            <>
                                                <p className="text-[#3c2c47] font-medium">Vârstă: {pet.description}</p>
                                                <p className="text-[#3c2c47] font-medium">Adoptat: {pet.adopted ? 'DA' : 'NU'}</p>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                <div className="bg-[#9b6e8e] p-2 rounded-lg styleIcons">
                                    <BookOpenText className="w-5 h-5 text-white" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-black/70 mb-1">Descriere</p>
                                    <p className="text-[#3c2c47] font-medium">{pet.behavior || 'N/A'}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                <div className="bg-[#9b6e8e] p-2 rounded-lg styleIcons">
                                    <BriefcaseMedical className="w-5 h-5 text-white" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-black/70 mb-1">Istoric medical</p>
                                    <p className="text-[#3c2c47] font-medium">{pet.medicalHistory || 'N/A'}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                <div className="bg-[#9b6e8e] p-2 rounded-lg styleIcons">
                                    <Clock className="w-5 h-5 text-white" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-black/70 mb-1">Compatibilitate</p>
                                    <p className="text-[#3c2c47] font-medium">{pet.compatibility || 'N/A'}</p>
                                </div>
                            </div>
                        </div>


                        {(isOwner || isAdmin) && (
                            <div className="modal-actions">
                                <button className="delete-modal-btn"
                                    onClick={handleDeleteClick}
                                    style={{ marginRight: 10 }}
                                >Ștergere</button>
                                <button className="edit-modal-btn"
                                    onClick={handleEdit}
                                >Editare</button>
                            </div>
                        )}
                        <hr />

                        <div className="bg-white/60 rounded-xl border border-purple-100/5 transition-colors custom-display-data">
                            <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                <div className="bg-[#7f6173] p-2 rounded-lg styleIcons">
                                    <User className="w-5 h-5 text-white" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-black/70 mb-1">Utilizator:
                                        <span className="text-[#3c2c47] font-medium"> {pet.user?.username}</span>
                                    </p>
                                    <p className="text-sm font-medium text-black/70 mb-1">Nume:
                                        <span className="text-[#3c2c47] font-medium"> {pet.user?.firstName} {pet.user?.lastName}</span>
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                <div className="bg-[#7f6173] p-2 rounded-lg styleIcons">
                                    <Mail className="w-5 h-5 text-white" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-black/70 mb-1">Email</p>
                                    <p className="text-[#3c2c47] font-medium">{pet.user?.email}</p>
                                </div>
                            </div>
                        </div>


                        {pet.user?.shelter && (
                            <div className="bg-white/60 rounded-xl border border-purple-100/5 transition-colors custom-display-data">
                                <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                    <div className="bg-[#4e3b61] p-2 rounded-lg styleIcons">
                                        <Building className="w-5 h-5 text-white" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-black/70 mb-1">Adăpost:</p>
                                        <p className="text-[#3c2c47] font-medium">{pet.user?.shelter?.name}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                    <div className="bg-[#4e3b61] p-2 rounded-lg styleIcons">
                                        <MapPin className="w-5 h-5 text-white" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-black/70 mb-1">Adresă</p>
                                        <p className="text-[#3c2c47] font-medium">{pet.user?.shelter?.address}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                    <div className="bg-[#4e3b61] p-2 rounded-lg styleIcons">
                                        <Phone className="w-5 h-5 text-white" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-black/70 mb-1">Telefon</p>
                                        <p className="text-[#3c2c47] font-medium">{pet.user?.shelter?.telephone}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                    <div className="bg-[#4e3b61] p-2 rounded-lg styleIcons">
                                        <Mail className="w-5 h-5 text-white" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-black/70 mb-1">Email</p>
                                        <p className="text-[#3c2c47] font-medium">{pet.user?.shelter?.email}</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                        )}

                </div>
        </>
    )
}

{
    showCarouselModal && pet.mediaFiles.length > 0 && (
        <SimpleCarousel
            mediaFiles={pet.mediaFiles}
            selectedIndex={selectedMediaIndex}
            onClose={() => setShowCarouselModal(false)}
        />
    )
}

{
    showProfileImageModal && (
        <div className="carousel-modal-overlay">
            <div className="carousel-modal">
                <button className="close-button-modal carousel" onClick={() => setShowProfileImageModal(false)}>
                    <span className='close-button-modal-text carousel'>x</span>
                </button>

                <div className="carousel-content">
                    <img
                        src={pet.profileImage ? pet.profileImage.url : "/empty_profile.png"}
                        alt="Imagine profil"
                        className="carousel-media"
                    />
                </div>
            </div>
        </div>
    )
}

{
    showCropper && selectedImage && (
        <ImageCropper
            image={selectedImage}
            onCropDone={(croppedBlob) => {
                handelProfileImage("UPLOAD", new File([croppedBlob], "profile.jpg", { type: "image/jpeg" }));
                setShowCropper(false);
                setSelectedImage(null);
            }}
            onCancel={() => {
                setShowCropper(false);
                setSelectedImage(null);
            }}
        />
    )
}



        </div >
    );
};

export default PetDetailsModal;

