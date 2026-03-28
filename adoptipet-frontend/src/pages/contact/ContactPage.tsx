import React, { useState } from 'react';
import './ContactPage.css';
import './../profile/ProfilePage.css'

interface Props {
    setToastMessage: (msg: string) => void;
}

const ContactPage: React.FC<Props> = ({ setToastMessage }) => {
    const [nume, setNume] = useState('');
    const [email, setEmail] = useState('');
    const [description, setDescription] = useState('');
    const [reason, setReason] = useState('');
    const [userType, setUserType] = useState('');
    const [termsAccepted, setTermsAccepted] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const token = localStorage.getItem('token');

        const payload = {
            nume,
            email,
            description,
            reason,
            userType,
            termsAccepted
        };

        try {

            if (!nume?.trim()) {
                throw new Error('Numele trebuie completat.');
            }
            if (!email?.trim()) {
                throw new Error('Email-ul trebuie completat.');
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                throw new Error('Email-ul nu este valid.');
            }

            if (!description?.trim()) {
                throw new Error('Trebuie scrisă o descriere.');
            }

            const response = await fetch('http://localhost:8080/api/feedback', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error('Eroare la trimiterea feedback-ului');
            }

            setToastMessage('Feedback trimis cu succes!');

            setNume('');
            setEmail('');
            setDescription('');
            setReason('');
            setUserType('');
            setTermsAccepted(false);

        } catch (error: any) {
            if (error.response?.data) {
                setToastMessage(error.response.data.error_message || 'A apărut o eroare. Încearcă din nou.');
            } else if (error.message) {
                setToastMessage(error.message);
            } else {
                setToastMessage('Eroare de rețea sau server inactiv.')
            }
        }
    };

    return (
        <div className="contact-container">
            <div className="contact-card">
                <div className="contact-info">
                    <h2>Contactați-ne</h2>
                    <p>
                        <img src="/icons/telephone.png"
                            style={{ width: 30, display: 'inline-block', marginRight: 10 }}
                            alt="Contact animal"
                            className="contact-image" />
                        <i className="fa fa-envelope"></i> adoptipet.oficial@gmail.com
                    </p>
                    <p>
                        <img src="/icons/telephone.png"
                            style={{ width: 30, display: 'inline-block', marginRight: 10 }}
                            alt="Contact animal"
                            className="contact-image" />
                        <i className="fa fa-phone"></i> +40 072 553 3609
                    </p>
                    <p>
                        <img src="/icons/email.png"
                            style={{ width: 30, display: 'inline-block', marginRight: 10 }}
                            alt="Contact animal"
                            className="contact-image" />
                        <i className="fa fa-phone"></i> +40 073 553 3888
                    </p>
                </div>
                <img src="/dog-cat-contact.png" alt="Contact animal" className="contact-image" />
            </div>

            <div className="contact-form-card">
                <h3>Trimite-ne un mesaj!</h3>
                <form onSubmit={handleSubmit}>
                    <input
                        className='contact-input-form margin'
                        type="text"
                        placeholder="Nume"
                        value={nume}
                        onChange={(e) => setNume(e.target.value)}
                    />
                    <input
                        className='contact-input-form margin'
                        type="text"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    {/* Select Tip Mesaj */}
                    <select
                        className='feedback-select'
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                    >
                        <option value="">Selectează tipul mesajului</option>
                        <option value="intrebare">Întrebare</option>
                        <option value="feedback">Feedback</option>
                        <option value="sesizare">Sesizare</option>
                    </select>

                    {/* Radio Buttons */}
                    <div className="radio-group">
                        <label>
                            <input
                                type="radio"
                                name="satisfactie"
                                value="multumit"
                                checked={userType === 'multumit'}
                                onChange={(e) => setUserType(e.target.value)}
                            /> Mulțumit
                        </label>
                        <label>
                            <input
                                type="radio"
                                name="satisfactie"
                                value="neutru"
                                checked={userType === 'neutru'}
                                onChange={(e) => setUserType(e.target.value)}
                            /> Neutru
                        </label>
                        <label>
                            <input
                                type="radio"
                                name="satisfactie"
                                value="nemultumit"
                                checked={userType === 'nemultumit'}
                                onChange={(e) => setUserType(e.target.value)}
                            /> Nemulțumit
                        </label>
                    </div>

                    {/* Checkbox GDPR */}
                    <label className="checkbox-label">
                        <input
                            type="checkbox"
                            checked={termsAccepted}
                            onChange={(e) => setTermsAccepted(e.target.checked)}
                            required
                        />
                        Sunt de acord cu prelucrarea datelor mele personale (GDPR)
                    </label>

                    <textarea
                        className='contact-input-form'
                        placeholder="Mesaj..."
                        rows={4}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />

                    <button type="submit" className='purple-simple-btn'>Trimite</button>
                </form>

            </div>

            {/* Paws decor */}
            <img src="/paw.png" className="paw paw1" alt="paw" />
            <img src="/paw.png" className="paw paw2" alt="paw" />
            <img src="/paw.png" className="paw paw3" alt="paw" />
            <img src="/paw.png" className="paw paw4" alt="paw" />
            <img src="/paw.png" className="paw paw5" alt="paw" />
            <img src="/paw.png" className="paw paw6" alt="paw" />
        </div>
    );
};

export default ContactPage;
