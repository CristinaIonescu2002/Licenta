import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './SheltersPage.css';
import ShelterDetailsModal from './ShelterDetailsModal';
import { useLocation } from 'react-router-dom';

const ITEMS_PER_PAGE = 7;

interface Props {
    setToastMessage: (msg: string) => void;
}

const SheltersPage: React.FC<Props> = ({ setToastMessage }) => {

    const [shelters, setShelters] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);

    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const initialSearch = searchParams.get('search') || '';
    const [searchTerm, setSearchTerm] = useState(initialSearch);


    const loggedInUser = JSON.parse(localStorage.getItem('user') || '{}');

    const fetchShelters = async () => {
        const token = localStorage.getItem('token');

        axios.get('http://localhost:8080/api/shelters/all', {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        })
        .then(response => {
            setShelters(response.data);
        })
        .catch(error => {
            if (error.response?.data) {
                setToastMessage(error.response.data.error_message || 'Eroare la încărcarea animalelor.');
            } else {
                setToastMessage('Eroare de rețea sau server inactiv.');
            }
        });
    };

    useEffect(() => {
        fetchShelters();
    }, []);

    const filteredShelters = shelters.filter((shelter: any) => {
        const term = searchTerm.toLowerCase().trim();

        const name = shelter.name?.toLowerCase() || '';
        const address = shelter.address?.toLowerCase() || '';
        const email = shelter.email?.toLowerCase() || '';

        return (
            name.includes(term) ||
            name.split(/\s+/).some((word: string) => word.includes(term)) ||

            address.includes(term) ||
            address.split(/\s+/).some((word: string) => word.includes(term)) ||

            email.includes(term)
        );
    });

    const totalPages = Math.ceil(filteredShelters.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const sheltersToDisplay = filteredShelters.slice(startIndex, endIndex);

    const handlePageClick = (page: number) => {
        setCurrentPage(page);
    };

    const [showModal, setShowModal] = useState(false);

    const [newShelter, setNewShelter] = useState({
        name: '',
        description: '',
        address: '',
        telephone: '',
        email: '',
        userId: loggedInUser?.id || null
    });


    const handleChange = (e: React.ChangeEvent<any>) => {
        const { name, value, type, checked } = e.target;
        setNewShelter(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleCreateOwnShelter = async () => {
        const token = localStorage.getItem('token');
        try {
            await axios.post('http://localhost:8080/api/shelter/create-own-pet', newShelter, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            setShowModal(false);
            window.location.reload(); // sau reapelează API-ul
        } catch (err) {
            setToastMessage("Eroare la adăugarea animalului");
        }
    };

    const handleRowClick = (id: string) => {
        setSelectedShelter(id);
    };

    const [selectedShelter, setSelectedShelter] = useState<any>(null);

    useEffect(() => {
        if (selectedShelter) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'auto';
        }

        return () => {
            document.body.style.overflow = 'auto';
        };
    }, [selectedShelter]);

    return (
        <div className="data-page-container">
            <div className="table-box">
                <div className='search-box'>
                    <img src="/icons/magnifying-glass.png" alt="search" className="search-image" />
                    <input
                        type="text"
                        placeholder="Caută după nume, adresă sau email..."
                        className="search-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                {/* <button className="add-pet-btn" onClick={() => setShowModal(true)}>Adaugă animal</button> */}

                {showModal && (
                    <div className="modal-overlay">
                        <div className="modal-content">
                            <h3>Adaugă un adăpost</h3>

                            <div className="form-group">
                                <input type="text" name="name" value={newShelter.name} onChange={handleChange} required placeholder=" " />
                                <label className={newShelter.name ? 'filled' : ''}>Nume adăpost</label>
                            </div>

                            <div className="form-group">
                                <input type="text" name="address" value={newShelter.address} onChange={handleChange} required placeholder=" " />
                                <label className={newShelter.address ? 'filled' : ''}>Adresă</label>
                            </div>

                            <div className="form-group">
                                <input type="text" name="telephone" value={newShelter.telephone} onChange={handleChange} required placeholder=" " />
                                <label className={newShelter.telephone ? 'filled' : ''}>Telefon</label>
                            </div>

                            <div className="form-group">
                                <input type="text" name="email" value={newShelter.email} onChange={handleChange} required placeholder=" " />
                                <label className={newShelter.email ? 'filled' : ''}>Email</label>
                            </div>

                            <div className="form-group">
                                <textarea
                                    name="description"
                                    rows={4}
                                    value={newShelter.description}
                                    onChange={handleChange}
                                    placeholder=" "
                                    className="contact-input-form"
                                />
                                <label className={newShelter.description ? 'filled' : ''}>Descriere</label>
                            </div>



                            <div className="modal-actions">
                                <button className="purple-btn" onClick={handleCreateOwnShelter}>Adaugă animal</button>
                                <button className="purple-btn" onClick={() => setShowModal(false)}>Renunță</button>
                            </div>
                        </div>
                    </div>
                )}

                <div className='table'>
                    {shelters.length === 0 ? (
                        <div className="no-data-box">
                            <p>Încă nu sunt postate animăluțe.</p>
                        </div>
                    ) : (
                        <>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        {loggedInUser?.role?.name === 'ADMIN' && (
                                            <th>Id</th>
                                        )}
                                        <th>Nume</th>
                                        <th>Adresă</th>
                                        <th>Telefon</th>
                                        <th>Email</th>
                                        <th>Descriere</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sheltersToDisplay.map((shelter: any) => (
                                        <tr key={shelter.id} onClick={() => handleRowClick(shelter.id)} style={{ cursor: 'pointer' }}>
                                            {loggedInUser?.role?.name === 'ADMIN' && (
                                                <td>{shelter.id}</td>
                                            )}
                                            <td>{shelter.name}</td>
                                            <td>{shelter.address}</td>
                                            <td>{shelter.telephone}</td>
                                            <td>{shelter.email}</td>
                                            <td>{shelter.description}</td>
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
            {selectedShelter && (
                <ShelterDetailsModal shelterId={selectedShelter} onClose={() => setSelectedShelter(null)} setToastMessage={setToastMessage} fetchShelters={fetchShelters} />
            )}
        </div>

    );
};

export default SheltersPage;
