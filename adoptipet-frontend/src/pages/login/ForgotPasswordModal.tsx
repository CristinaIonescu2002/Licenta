import React, { useState, useEffect } from 'react';
import './ForgotPasswordModal.css';
import './../Reusable.css';

interface Props {
    onClose: () => void;
    setToastMessage: (msg: string) => void;
}

const ForgotPasswordModal: React.FC<Props> = ({ onClose, setToastMessage }) => {
    const [step, setStep] = useState<'email' | 'code' | 'reset'>('email');
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [enteredCode, setEnteredCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [timeLeft, setTimeLeft] = useState(300); // 5 minute = 300 secunde
    const [isExpired, setIsExpired] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);


    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    };

    useEffect(() => {
        if (step === 'code' && timeLeft > 0) {
            const timer = setInterval(() => {
                setTimeLeft(prev => prev - 1);
            }, 1000);

            return () => clearInterval(timer);
        }

        if (timeLeft === 0) {
            setIsExpired(true);
        }
    }, [timeLeft, step]);

    const handleSendEmail = async () => {
        setEnteredCode('');
        setIsLoading(true);

        try {
            const response = await fetch('http://localhost:8080/api/auth/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email }),
            });

            if (!response.ok) {
                const msg = await response.text();
                setToastMessage(msg || 'Date incorecte');
                return;
            }

            const text = await response.text();

            if (!response.ok) {
                setToastMessage(text || 'Date incorecte');
                return;
            }

            setToastMessage(text);

            setStep('code');
            //setTimeLeft(300); // reset la 5 minute
            setIsExpired(false); // reset stare
        } catch (error: any) {
            if (error.response?.data) {
                setToastMessage(error.response.data.error_message || 'Eroare la trimiterea emailului.');
            } else if (error.message) {
                setToastMessage(error.message);
            } else {
                setToastMessage('Eroare de rețea sau server inactiv.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyCode = async () => {
        try {
            const response = await fetch('http://localhost:8080/api/auth/validate-reset-code', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: username,
                    code: enteredCode,
                }),
            });

            if (!response.ok) {
                const msg = await response.text();
                setToastMessage(msg || 'Cod invalid sau expirat.');
                return;
            }

            setStep('reset');
        } catch (error: any) {
            if (error.response?.data) {
                setToastMessage(error.response.data.error_message || 'Eroare la validarea codului.');
            } else if (error.message) {
                setToastMessage(error.message);
            } else {
                setToastMessage('Eroare de rețea sau server inactiv.');
            }

        }
    };

    const handleSaveNewPassword = async () => {
        if (newPassword !== confirmPassword) {
            setToastMessage('Parolele nu coincid.');
            return;
        }

        try {
            await fetch('http://localhost:8080/api/auth/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email,
                    username,
                    newPassword,
                }),
            });

            //setToastMessage('Parolă resetată cu succes!');
            setSuccessMessage('Parola a fost resetată cu succes! Poți închide această fereastră.');

            //onClose();
        } catch (err) {
            setToastMessage('Eroare la resetarea parolei.');

        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal">
                <button className="close-btn" onClick={onClose}>×</button>

                {successMessage ? (
                    <div className="success-message-modal" style={{ marginBottom: 10 }}>
                        <h3 style={{ fontSize: 21, color: '#4BB543' }}>Succes!</h3>
                        <p style={{ textAlign: 'center', color: '#333' }}>{successMessage}</p>
                    </div>
                ) : (
                    <>
                        {step === 'email' && (
                            <>
                                <h3 style={{ fontSize: 21 }}>Recuperare parolă</h3>

                                <div className="form-group">
                                    <input
                                        type="text"
                                        value={username}
                                        onChange={e => setUsername(e.target.value)}
                                        required
                                        placeholder=" "
                                        style={{ backgroundColor: "#dfd3e7" }}
                                    />
                                    <label className={username ? 'filled' : ''}>Username</label>
                                </div>

                                <div className="form-group">
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={e => setEmail(e.target.value)}
                                        required
                                        placeholder=" "
                                        style={{ backgroundColor: "#dfd3e7" }}
                                    />
                                    <label className={email ? 'filled' : ''}>Email</label>
                                </div>

                                <button className="purple-simple-btn" onClick={handleSendEmail} disabled={isLoading}>
                                    {isLoading ? 'Se trimite...' : 'Trimite codul'}
                                </button>

                            </>
                        )}

                        {step === 'code' && (
                            <>
                                <h3 style={{ fontSize: 21 }}>Verificare cod</h3>

                                <div className="form-group">
                                    <input
                                        type="text"
                                        value={enteredCode}
                                        onChange={e => setEnteredCode(e.target.value)}
                                        required
                                        placeholder=" "
                                        style={{ backgroundColor: "#dfd3e7" }}
                                    />
                                    <label className={enteredCode ? 'filled' : ''}>Cod primit</label>
                                </div>

                                <p style={{ textAlign: 'center', color: '#333', marginBottom: 10 }}>
                                    {isExpired ? 'Codul a expirat.' : `Codul expiră în: ${formatTime(timeLeft)}`}
                                </p>

                                <div style={{ display: 'flex', flexDirection: 'column' }}>
                                    <button className="purple-simple-btn" onClick={handleVerifyCode} disabled={isExpired}
                                        style={{ margin: 0 }}>
                                        Continuă
                                    </button>

                                    <button
                                        className="purple-simple-btn"
                                        onClick={handleSendEmail}
                                        disabled={!isExpired}
                                        style={{
                                            opacity: isExpired ? 1 : 0.6, cursor: isExpired ? 'pointer' : 'not-allowed',
                                            whiteSpace: "nowrap"
                                        }}
                                    >
                                        Retrimite codul
                                    </button>
                                </div>
                            </>
                        )}

                        {step === 'reset' && (
                            <>
                                <h3 style={{ fontSize: 21 }}>Resetează parola</h3>

                                <div className="form-group">
                                    <input
                                        type="password"
                                        value={newPassword}
                                        onChange={e => setNewPassword(e.target.value)}
                                        required
                                        placeholder=" "
                                        style={{ backgroundColor: "#dfd3e7" }}
                                    />
                                    <label className={newPassword ? 'filled' : ''}>Parolă nouă</label>
                                </div>

                                <div className="form-group">
                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={e => setConfirmPassword(e.target.value)}
                                        required
                                        placeholder=" "
                                        style={{ backgroundColor: "#dfd3e7" }}
                                    />
                                    <label className={confirmPassword ? 'filled' : ''}>Confirmă parola</label>
                                </div>

                                <button className="purple-simple-btn" onClick={handleSaveNewPassword}>Salvează</button>
                            </>
                        )}
                    </>
                )}

            </div>
        </div>
    );
};

export default ForgotPasswordModal;
