import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './FeedbackPage.css';
import FeedbackDetailsModal from './FeedbackDetailsModal';
import { useLocation } from 'react-router-dom';

const ITEMS_PER_PAGE = 7;

interface Props {
    setToastMessage: (msg: string) => void;
}

const FeedbackPage: React.FC<Props> = ({ setToastMessage }) => {

    const [feedback, setFeedback] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);

    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const initialSearch = searchParams.get('search') || '';
    const [searchTerm, setSearchTerm] = useState(initialSearch);


    const loggedInUser = JSON.parse(localStorage.getItem('user') || '{}');

    const fetchFeedback = () => {
        const token = localStorage.getItem('token');
        axios.get('http://localhost:8080/api/feedback', {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        })
            .then(response => {
                setFeedback(response.data.sort((a: any, b: any) => {
                    return new Date(b.creationTime).getTime() - new Date(a.creationTime).getTime();
                }));
            })
            .catch(error => {
                if (error.response?.data) {
                    setToastMessage(error.response.data.error_message || 'Eroare la încărcarea feedbackurilor.');
                } else {
                    setToastMessage('Eroare de rețea sau server inactiv.');
                }
            });
    };

    useEffect(() => {
        fetchFeedback();
    }, []);

    const filteredFeedback = feedback.filter((feedback: any) => {
        const term = searchTerm.toLowerCase();

        return (
            feedback.nume?.toLowerCase().includes(term) ||
            feedback.email?.toLowerCase().includes(term) ||
            feedback.reason?.toLowerCase().includes(term) ||
            feedback.userType?.toLowerCase().includes(term)
        );
    });

    const totalPages = Math.ceil(filteredFeedback.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const feedbackToDisplay = filteredFeedback.slice(startIndex, endIndex);

    const handlePageClick = (page: number) => {
        setCurrentPage(page);
    };

    const [showModal, setShowModal] = useState(false);

    const handleRowClick = (id: string) => {
        setSelectedFeedback(id);
    };

    const [selectedFeedback, setSelectedFeedback] = useState<any>(null);

    return (
        <div className="data-page-container">
            <div className="table-box">
                <div className='search-box'>
                    <img src="/icons/magnifying-glass.png" alt="search" className="search-image" />
                    <input
                        type="text"
                        placeholder="Caută feedback..."
                        className="search-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
                    />
                </div>
                <div className='table'>
                    {feedback.length === 0 ? (
                        <div className="no-data-box">
                            <p>Încă nu sunt postate feedbackuri.</p>
                        </div>
                    ) : (
                        <>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Data</th>
                                        <th>Nume</th>
                                        <th>Email</th>
                                        <th>Descriere</th>
                                        <th>Motiv</th>
                                        <th>Tip user</th>
                                        <th>Termeni si conditii</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {feedbackToDisplay.map((feedback: any) => (
                                        <tr
                                            key={feedback.id}
                                            onClick={() => handleRowClick(feedback.id)}
                                            className={feedback.solved ? 'row-disabled' : ''}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <td>{new Date(feedback.creationTime).toLocaleString('ro-RO', {
                                                day: '2-digit',
                                                month: '2-digit',
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}</td>
                                            <td>{feedback.nume}</td>
                                            <td>{feedback.email}</td>
                                            <td>{feedback.description}</td>
                                            <td>{feedback.reason}</td>
                                            <td>{feedback.userType}</td>
                                            <td>{feedback.termsAccepted ? 'DA' : 'NU'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {/* Paginare */}
                            <div className="pagination">
                                {Array.from({ length: totalPages }, (_, index) => index + 1)
                                    .filter(page => {
                                        return (
                                            page === 1 ||
                                            page === totalPages ||
                                            Math.abs(page - currentPage) <= 1
                                        );
                                    })
                                    .reduce((acc: (number | string)[], page, index, arr) => {
                                        if (index > 0 && page - (arr[index - 1] as number) > 1) {
                                            acc.push('...');
                                        }
                                        acc.push(page);
                                        return acc;
                                    }, [])
                                    .map((page, index) => (
                                        <button
                                            key={index}
                                            onClick={() => typeof page === 'number' && handlePageClick(page)}
                                            className={page === currentPage ? 'active' : ''}
                                            disabled={page === '...'}
                                            style={{ cursor: page === '...' ? 'default' : 'pointer' }}
                                        >
                                            {page}
                                        </button>
                                    ))}
                            </div>
                        </>
                    )}
                </div>
            </div>
            {selectedFeedback && (
                <FeedbackDetailsModal feedbackId={selectedFeedback} onClose={() => {
                    setSelectedFeedback(null);
                    fetchFeedback();
                }}
                    setToastMessage={setToastMessage}
                    fetchFeedback={fetchFeedback} />
            )}
        </div>

    );
};

export default FeedbackPage;
