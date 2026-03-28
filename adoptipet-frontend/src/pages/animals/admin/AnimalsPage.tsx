import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../AnimalsPage.css';
import PetDetailsModal from '../PetDetailsModal';
import { useLocation } from 'react-router-dom';

const ITEMS_PER_PAGE = 6;

interface Pet {
    id: string;
    name: string;
    description: string;
    age: string;
    isAdopted: boolean;
    userId?: string;
    username?: string;
    shelterName?: string;
    behavior?: string;
    medicalHistory?: string;
    compatibility?: string;
    creationTime: string;
    updatedTime: string;
}

interface Props {
    setToastMessage: (msg: string) => void;
}

const AnimalsPage: React.FC<Props> = ({ setToastMessage }) => {

    const [pets, setPets] = useState<Pet[]>([]);
    const [originalPets, setOriginalPets] = useState<Pet[]>([]);

    const [shouldMoveAfterRefresh, setShouldMoveAfterRefresh] = useState<null | 'top' | 'bottom'>(null);

    const [currentPage, setCurrentPage] = useState(1);

    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const initialSearch = searchParams.get('search') || '';
    const [searchTerm, setSearchTerm] = useState(initialSearch);
    const [showRoleInfo, setShowRoleInfo] = useState(false);
    const [sortOrder, setSortOrder] = useState("originalDesc");

    const loggedInUser = JSON.parse(localStorage.getItem('user') || '{}');

    const refreshPets = () => {

        if (sortOrder === 'original') {
            setShouldMoveAfterRefresh('bottom');
        } else if (sortOrder === 'originalDesc') {
            setShouldMoveAfterRefresh('top');
        }

        fetchAllPets();
    }

    const fetchAllPets = () => {
        const token = localStorage.getItem('token');

        axios.get('http://localhost:8080/api/pets/getAll', {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }).then(response => {
            setOriginalPets(response.data);
            setPets(response.data);
        }).catch(error => {
            if (error.response?.data) {
                setToastMessage(error.response.data.error_message || 'Eroare la reîncărcarea animalelor.');
            } else {
                setToastMessage('Eroare de rețea sau server inactiv.');
            }
        });
    };

    useEffect(() => {
        fetchAllPets();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [sortOrder]);

    useEffect(() => {
        if (shouldMoveAfterRefresh === 'top') {
            setCurrentPage(1);
            setShouldMoveAfterRefresh(null);
        } else if (shouldMoveAfterRefresh === 'bottom') {
            const pages = Math.ceil(pets.length / ITEMS_PER_PAGE);
            setCurrentPage(pages);
            setShouldMoveAfterRefresh(null);
        }
    }, [pets, shouldMoveAfterRefresh]);

    const selectedPets = (() => {
        if (sortOrder === 'original') {
            return [...originalPets].sort((a, b) => {
                const updatedDiff = (a.updatedTime || '').localeCompare(b.updatedTime || '');
                if (updatedDiff !== 0) return updatedDiff;
                return a.name.localeCompare(b.name);
            });
        }
        if (sortOrder === 'originalDesc') {
            return [...originalPets].sort((a, b) => {
                const updatedDiff = (b.updatedTime || '').localeCompare(a.updatedTime || '');
                if (updatedDiff !== 0) return updatedDiff;
                return a.name.localeCompare(b.name);
            });
        }
        return [...pets];
    })();

    const filteredPets = selectedPets.filter((pet: Pet) => {
        const petName = pet.name?.toLowerCase() || '';
        const username = pet.username?.toLowerCase() || '';
        const shelterName = pet.shelterName?.toLowerCase() || '';
        const search = searchTerm.toLowerCase().trim();

        return (
            petName.includes(search) ||
            username.includes(search) ||
            shelterName.split(/\s+/).some((word: string) => word.includes(search)) ||
            shelterName.includes(search)
        );
    });

    if (sortOrder === 'asc') {
        filteredPets.sort((a, b) => {
            const timeDiff = b.creationTime.localeCompare(a.creationTime);
            if (timeDiff !== 0) return timeDiff;
            return a.name.localeCompare(b.name);
        });
    } else if (sortOrder === 'desc') {
        filteredPets.sort((a, b) => {
            const timeDiff = a.creationTime.localeCompare(b.creationTime);
            if (timeDiff !== 0) return timeDiff;
            return a.name.localeCompare(b.name);
        });
    }

    const totalPages = Math.ceil(filteredPets.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const petsToDisplay = filteredPets.slice(startIndex, endIndex);

    useEffect(() => {
        if (currentPage > totalPages && totalPages > 0) {
            setCurrentPage(totalPages);
        }
    }, [currentPage, totalPages]);

    const handlePageClick = (page: number) => {
        setCurrentPage(page);
    };

    const [showModal, setShowModal] = useState(false);

    const [newPet, setNewPet] = useState({
        name: '',
        description: '',
        age: '',
        isAdopted: false,
        userId: null,
        behavior: '',
        medicalHistory: '',
        compatibility: ''
    });

    const handleChange = (e: React.ChangeEvent<any>) => {
        const { name, value, type, checked } = e.target;
        setNewPet(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleCreateOwnPet = async () => {
        const token = localStorage.getItem('token');
        try {
            console.log(newPet.userId);
            if (newPet.userId == '' || newPet.userId == null) {
                newPet.userId = loggedInUser.id;

                await axios.post('http://localhost:8080/api/pets/create-own-pet', newPet, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
            } else {
                await axios.post('http://localhost:8080/api/pets/create', newPet, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
            }

            setShowModal(false);
            window.location.reload(); // sau reapelează API-ul
        } catch (error: any) {
            if (error.response?.data) {
                setToastMessage(error.response.data.error_message || "Eroare la adăugarea animalului");
            } else if (error.message) {
                setToastMessage(error.message);
            } else {
                setToastMessage("Eroare la adăugarea animalului");
            }
        }
    };

    const handleRowClick = (id: string) => {
        setSelectedPet(id);
    };

    const [selectedPet, setSelectedPet] = useState<any>(null);

    useEffect(() => {
        if (selectedPet || showModal) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'auto';
        }

        return () => {
            document.body.style.overflow = 'auto';
        };
    }, [selectedPet, showModal]);

    return (
        <div className="data-page-container">
            <div className="table-box">
                <div className='search-box'>
                    <img src="/icons/magnifying-glass.png" alt="search" className="search-image" />
                    <input
                        type="text"
                        placeholder="Caută după animal, utilizator sau adăpost..."
                        className="search-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
                    />
                </div>

                <div style={{ display: "inline-flex", gap: 20 }}>
                    <button className="add-pet-btn" onClick={() => setShowModal(true)}>Adaugă animal</button>

                    <div className="sort-box">
                        <select
                            id="sortOrder"
                            value={sortOrder}
                            onChange={(e) => setSortOrder(e.target.value)}
                            className="feedback-select"
                            style={{ fontSize: 16, padding: "10px 30px 10px 18px" }}
                        >
                            <option value="originalDesc">Modificate cel mai recent</option>
                            <option value="original">Modificate cel mai demult</option>
                            <option value="asc">Cele mai noi</option>
                            <option value="desc">Cele mai vechi</option>
                        </select>
                    </div>
                </div>

                {showModal && (
                    <div className="modal-overlay">
                        <button className="close-button-modal" style={{ top: 200 }} onClick={() => setShowModal(false)}><span className='close-button-modal-text'>x</span></button>
                        <div className="modal-content">
                            <h3>Adaugă un animal</h3>

                            {loggedInUser?.role?.name === 'ADMIN' && (
                                <>
                                    <div className="form-group">
                                        <input
                                            type="text"
                                            name="userId"
                                            value={newPet.userId ?? ''}
                                            onChange={handleChange}
                                            required
                                            placeholder=" "
                                        />
                                        <label className={newPet.userId ? 'filled' : ''}>ID utilizator</label>
                                    </div>
                                    <div className="form-group" style={{ margin: "0px 0px -20px 10px", justifyItems: "center" }}>
                                        <button
                                            type="button"
                                            className={`info-btn ${showRoleInfo ? 'active' : ''}`}
                                            onClick={() => setShowRoleInfo(prev => !prev)}
                                        >
                                            {showRoleInfo ? '− Ascunde detaliile' : '+ Vezi detalii despre Id utilizator'}
                                        </button>

                                        <div className={`role-info-container ${showRoleInfo ? 'visible' : ''}`}>
                                            <ul className="role-info-list" style={{ justifyItems: "center" }}>
                                                <li>Dacă nu se completează, animăluțul se va adăuga pe userul curent.</li>
                                            </ul>
                                        </div>
                                    </div>
                                </>
                            )}
                            <div className="form-group">
                                <input
                                    type="text"
                                    name="name"
                                    value={newPet.name}
                                    onChange={handleChange}
                                    required
                                    placeholder=" "
                                />
                                <label className={newPet.name ? 'filled' : ''}>
                                    Nume <span className="required">*</span>
                                </label>
                            </div>

                            <div className="form-group">
                                <input
                                    type="text"
                                    name="age"
                                    value={newPet.age}
                                    onChange={handleChange}
                                    required
                                    placeholder=" "
                                />
                                <label className={newPet.age ? 'filled' : ''}>
                                    Vârstă <span className="required">*</span>
                                </label>
                            </div>

                            <div className="form-group">
                                <textarea
                                    className="contact-input-form"
                                    style={{ width: '100%' }}
                                    name="description"
                                    placeholder=" "
                                    rows={4}
                                    value={newPet.description}
                                    onChange={handleChange}
                                />
                                <label className={newPet.description ? 'filled' : ''}>Descriere</label>
                            </div>
                            <div className="form-group" >
                                <textarea
                                    className="contact-input-form"
                                    style={{ width: '100%' }}
                                    name="behavior"
                                    placeholder=" "
                                    rows={3}
                                    value={newPet.behavior}
                                    onChange={handleChange}
                                />
                                <label className={newPet.behavior ? 'filled' : ''}>Comportament</label>
                            </div>
                            <div className="form-group">
                                <textarea
                                    className="contact-input-form"
                                    style={{ width: '100%' }}
                                    name="medicalHistory"
                                    placeholder=" "
                                    rows={3}
                                    value={newPet.medicalHistory}
                                    required
                                    onChange={handleChange}
                                />
                                <label className={newPet.medicalHistory ? 'filled' : ''}>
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
                                    value={newPet.compatibility}
                                    onChange={handleChange}
                                />
                                <label className={newPet.compatibility ? 'filled' : ''}>Compatibilitate</label>
                            </div>
                            <div className="checkbox-group">
                                <input
                                    name="isAdopted"
                                    type="checkbox"
                                    checked={newPet.isAdopted}
                                    onChange={handleChange}
                                    id="adoptedCheckbox"
                                />
                                <label htmlFor="adoptedCheckbox">Adoptat</label>
                            </div>


                            <div className="modal-actions">
                                <button className="edit-modal-btn"
                                    onClick={handleCreateOwnPet}
                                    style={{ marginRight: 10 }}
                                >Adaugă animal</button>
                                <button
                                    className="purple-btn-close"
                                    onClick={() => {
                                        setNewPet({
                                            name: '',
                                            description: '',
                                            age: '',
                                            isAdopted: false,
                                            userId: null,
                                            behavior: '',
                                            medicalHistory: '',
                                            compatibility: ''
                                        });
                                        setShowModal(false);
                                    }}
                                >Renunță</button>
                            </div>
                        </div>
                    </div>
                )}

                <div className='table'>
                    {pets.length === 0 ? (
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
                                        <th>Descriere</th>
                                        <th>Vârstă</th>
                                        <th>Utilizator</th>
                                        <th>Adăpost</th>
                                        <th>Adoptat</th>
                                        <th>Timp de creare</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {petsToDisplay.map((pet: any) => (
                                        <tr
                                            key={pet.id}
                                            onClick={() => handleRowClick(pet.id)}
                                            className={pet.adopted ? 'row-disabled' : ''}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            {loggedInUser?.role?.name === 'ADMIN' && (
                                                <td>{pet.id}</td>
                                            )}
                                            <td>{pet.name}</td>
                                            <td>{pet.description}</td>
                                            <td>{pet.age || 'N/A'}</td>
                                            <td>{pet.username || 'Fără'}</td>
                                            <td>{pet.shelterName || 'N/A'}</td>
                                            <td>{pet.adopted ? 'DA' : 'NU'}</td>
                                            <td>{pet.creationTime}</td>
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
            {selectedPet && (
                <PetDetailsModal petId={selectedPet} onClose={() => setSelectedPet(null)} setToastMessage={setToastMessage} refreshPets={refreshPets} />
            )}
        </div>

    );
};

export default AnimalsPage;
