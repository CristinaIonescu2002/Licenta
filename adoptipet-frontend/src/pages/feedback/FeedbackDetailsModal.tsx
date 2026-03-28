import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { MapPin, Phone, Mail, User, FileText, Info } from 'lucide-react';

interface Feedback {
    id: string;
    nume: string;
    email: string;
    description: string;
    reason: string;
    userType: string;
    termsAccepted: boolean;
    creationTime: string;
    solved: boolean;
}

interface Props {
    feedbackId: string;
    onClose: () => void;
    setToastMessage: (msg: string) => void;
    fetchFeedback: () => void;
}

const FeedbackDetailsModal: React.FC<Props> = ({ feedbackId, onClose, setToastMessage, fetchFeedback }) => {
    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const [loading, setLoading] = useState(true);
    const [showConfirmDelete, setShowConfirmDelete] = useState(false);

    const fetchPetDetails = async () => {
        const token = localStorage.getItem('token');
        try {
            const response = await axios.get(`http://localhost:8080/api/feedback/${feedbackId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            setFeedback(response.data);
        } catch (error: any) {
            if (error.response?.data) {
                setToastMessage(error.response.data.error_message || 'Eroare la încărcarea feedbackului..');
            } else {
                setToastMessage('Eroare de rețea sau server inactiv.');
            }

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPetDetails();
    }, [feedbackId]);

    const handleDeleteClick = () => {
        setShowConfirmDelete(true);
    };

    const confirmDelete = async () => {
        const token = localStorage.getItem('token');
        try {
            await axios.delete(`http://localhost:8080/api/feedback/${feedbackId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            setToastMessage('Feedback șters.');
            setTimeout(() => fetchFeedback(), 100);
            onClose();
            //window.location.reload();
        } catch (error: any) {
            if (error.response?.data) {
                setToastMessage(error.response.data.error_message || 'Eroare la ștergerea feedback-ului.');
            } else {
                setToastMessage('Eroare de rețea sau server inactiv.');
            }
        } finally {
            setShowConfirmDelete(false);
        }
    };

    const toggleSolved = async () => {
        const token = localStorage.getItem('token');
        try {
            const newSolved = !feedback?.solved;

            console.log("Trimitem PATCH:", {
                solved: !feedback?.solved
            });

            await axios.patch(`http://localhost:8080/api/feedback/${feedbackId}/solved`,
                { solved: newSolved },
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
            setFeedback(prev => prev ? { ...prev, solved: newSolved } : prev);
        } catch (error: any) {
            if (error.response?.data) {
                setToastMessage(error.response.data.error_message || 'Eroare la actualizarea câmpului "revizuit".');
            } else {
                setToastMessage('Eroare de rețea sau server inactiv.');
            }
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

    if (!feedback) return null;

    return (
        <div className="modal-overlay">
            {showConfirmDelete ? (
                <>
                    <div className="confirm-overlay">
                        <div className="confirm-modal">
                            <p>Sigur vrei să ștergi acest feedback?</p>
                            <div className="confirm-actions">
                                <button className="red-btn" onClick={confirmDelete}>Da, șterge</button>
                                <button className="purple-btn" onClick={() => setShowConfirmDelete(false)}>Anulează</button>
                            </div>
                        </div>
                    </div>
                </>
            ) : (
                <>
                    <div className="modal-content" style={{ maxWidth: "40%" }}>
                        <button className="close-button-modal right"
                            onClick={onClose}
                        ><span className='close-button-modal-text'>x</span></button>

                        {false ? (
                            <>
                                {/* pentru un viitor edit */}
                            </>
                        ) : (
                            <>
                                <h3>Feedback</h3>
                                <h3>{new Date(feedback.creationTime).toLocaleString('ro-RO', {
                                    day: '2-digit',
                                    month: '2-digit',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}</h3>

                                <div style={{ gap: 5, display: "flex", flexDirection: "column" }}>
                                    <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                        <div className="bg-[#BB8B97] p-2 rounded-lg styleIcons">
                                            <User className="w-5 h-5 text-white" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-black/70 mb-1">Nume:
                                                <span className="text-[#3c2c47] font-medium"> {feedback.nume}</span>
                                            </p>
                                            <p className="text-sm font-medium text-black/70 mb-1">Tip user:
                                                <span className="text-[#3c2c47] font-medium"> {feedback.userType}</span>
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                        <div className="bg-[#BB8B97] p-2 rounded-lg styleIcons">
                                            <Mail className="w-5 h-5 text-white" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-black/70 mb-1">Email</p>
                                            <p className="text-[#3c2c47] font-medium">{feedback.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                        <div className="bg-[#BB8B97] p-2 rounded-lg styleIcons">
                                            <FileText className="w-5 h-5 text-white" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-black/70 mb-1">Motiv:
                                                <span className="text-[#3c2c47] font-medium"> {feedback.reason}</span>
                                            </p>
                                            <p className="text-sm font-medium text-black/70 mb-1">Descriere</p>
                                            <p className="text-[#3c2c47] font-medium">{feedback.description}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4 p-3 bg-white/60 rounded-xl border border-purple-100/50 hover:bg-white/80 transition-colors">
                                        <div className="bg-[#BB8B97] p-2 rounded-lg styleIcons">
                                            <Info className="w-5 h-5 text-white" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-black/70 mb-1">Termeni si conditii:
                                                <span className="text-[#3c2c47] font-medium"> {feedback.termsAccepted ? 'DA' : 'NU'}</span>
                                            </p>
                                            <p className="text-sm font-medium text-black/70 mb-1">Revizuit:
                                                <span className="text-[#3c2c47] font-medium"> {feedback.solved ? 'DA' : 'NU'}</span>
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="modal-actions">
                                    <button className="delete-modal-btn" onClick={handleDeleteClick} style={{ marginRight: 10 }}>Ștergere</button>
                                    <button
                                        onClick={toggleSolved}
                                        style={{ flex: 1 }}
                                        className={`solved-modal-btn ${feedback.solved ? 'gray' : 'green'}`}>
                                        Marchează ca {feedback.solved ? 'nerezolvat' : 'rezolvat'}
                                    </button>
                                </div>
                            </>
                        )}

                    </div>
                </>
            )}
        </div>
    );
};

export default FeedbackDetailsModal;
