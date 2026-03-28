import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './UsersPage.css';
import UserDetailsModal from './UserDetailsModal';
import { useLocation } from 'react-router-dom';

const ITEMS_PER_PAGE = 7;

interface Props {
    setToastMessage: (msg: string) => void;
}

const UsersPage: React.FC<Props> = ({ setToastMessage }) => {

    const [users, setUsers] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);

    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const initialSearch = searchParams.get('search') || '';
    const [searchTerm, setSearchTerm] = useState(initialSearch);
    const [showRoleInfo, setShowRoleInfo] = useState(false);


    const loggedInUser = JSON.parse(localStorage.getItem('user') || '{}');

    const fetchUsers = () => {
        const token = localStorage.getItem('token');

        if (!token) {
            console.error("Tokenul nu a fost găsit în localStorage.");
            return;
        }

        axios.get('http://localhost:8080/api/users/getAll', {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        })
        .then(response => {
            response.data.reverse()
            setUsers(response.data);
        })
        .catch(error => {
            if (error.response?.data) {
                setToastMessage(error.response.data.error_message || 'Eroare la încărcarea userilor.');
            } else {
                setToastMessage('Eroare de rețea sau server inactiv.');
            }
        }).finally(() => {setCurrentPage(1);});
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const filteredUsers = users.filter((user: any) => {
        const userName = user.name?.toLowerCase() || '';
        const username = user.username?.toLowerCase() || '';
        const shelterName = user.shelterName?.toLowerCase() || '';
        return (
            userName.includes(searchTerm) ||
            username.includes(searchTerm) ||
            shelterName.includes(searchTerm)
        );
    });

    const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const usersToDisplay = filteredUsers.slice(startIndex, endIndex);

    const handlePageClick = (page: number) => {
        setCurrentPage(page);
    };

    const [showModal, setShowModal] = useState(false);

    const [newUser, setNewUser] = useState({
        username: '',
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        hasShelter: false,
        shelterId: '',
        roleId: ''
    });

    const handleChange = (e: React.ChangeEvent<any>) => {
        const { name, value, type, checked } = e.target;
        setNewUser(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleCreateOwnUser = async () => {
        const token = localStorage.getItem('token');
        try {

            if (!newUser.username?.trim()) {
                throw new Error('Username-ul trebuie completat.');
            }
            if (!newUser.email?.trim()) {
                throw new Error('Email-ul trebuie completat.');
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(newUser.email)) {
                throw new Error('Email-ul nu este valid.');
            }

            if (!newUser.password?.trim()) {
                throw new Error('Parola trebuie completată.');
            }

            if (!newUser.roleId?.trim()) {
                throw new Error('Role id-ul trebuie completat.');
            }

            if (newUser.roleId == "1") {
                newUser.hasShelter = false;
            } else if (newUser.roleId == "2") {
                newUser.hasShelter = false;
            } else if (newUser.roleId == "3") {
                newUser.hasShelter = true;
            } else {
                throw new Error('Role id necorespunzator.');
            }

            await axios.post('http://localhost:8080/api/users/create', newUser, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            setShowModal(false);
            fetchUsers();
            setNewUser({
                username: '',
                firstName: '',
                lastName: '',
                email: '',
                password: '',
                hasShelter: false,
                shelterId: '',
                roleId: ''
            });
        } catch (error: any) {
            if (error.response?.data) {
                setToastMessage(error.response.data.error_message || 'Eroare la adăugarea utilizatorului.');
            } else if (error.message) {
                setToastMessage(error.message);
            } else {
                setToastMessage("Eroare la adăugarea utilizatorului.");
            }
        }
    };

    const handleRowClick = (id: string) => {
        setSelectedUser(id);
    };

    const [selectedUser, setSelectedUser] = useState<any>(null);

    useEffect(() => {
        if (selectedUser || showModal) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'auto';
        }

        return () => {
            document.body.style.overflow = 'auto';
        };
    }, [selectedUser, showModal]);

    return (
        <div className="data-page-container">
            <div className="table-box">
                <div className='search-box'>
                    <img src="/icons/magnifying-glass.png" alt="search" className="search-image" />
                    <input
                        type="text"
                        placeholder="Caută după username, adăpost sau rol..."
                        className="search-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
                    />
                </div>

                <button className="add-pet-btn" onClick={() => setShowModal(true)}>Adaugă utilizator</button>

                {showModal && (
                    <div className="modal-overlay">
                        <button className="close-button-modal" style={{top: 200}} onClick={() => setShowModal(false)}><span className='close-button-modal-text'>x</span></button>

                        <div className="modal-content">
                            <h3>Adaugă un utilizator</h3>

                            <div className="form-group">
                                <input type="text" name="username" value={newUser.username} onChange={handleChange} required placeholder=" " />
                                <label className={newUser.username ? 'filled' : ''}>
                                    Username <span className="required">*</span>
                                </label>
                            </div>

                            <div className="form-group">
                                <input type="text" name="firstName" value={newUser.firstName} onChange={handleChange} required placeholder=" " />
                                <label className={newUser.firstName ? 'filled' : ''}>Prenume</label>
                            </div>

                            <div className="form-group">
                                <input type="text" name="lastName" value={newUser.lastName} onChange={handleChange} required placeholder=" " />
                                <label className={newUser.lastName ? 'filled' : ''}>Nume</label>
                            </div>

                            <div className="form-group">
                                <input type="text" name="email" value={newUser.email} onChange={handleChange} required placeholder=" " />
                                <label className={newUser.email ? 'filled' : ''}>
                                    Email <span className="required">*</span>
                                </label>
                            </div>

                            <div className="form-group">
                                <input type="text" name="password" value={newUser.password} onChange={handleChange} required placeholder=" " />
                                <label className={newUser.password ? 'filled' : ''}>
                                    Parola <span className="required">*</span>
                                </label>
                            </div>

                            <div className="form-group">
                                <select
                                    name="roleId"
                                    className='feedback-select'
                                    style={{ padding: "6px 18px" }}
                                    value={newUser.roleId}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Selectează un rol <span className="required">*</span></option>
                                    <option value="1" disabled={newUser.hasShelter}>Admin</option>
                                    <option value="2" disabled={newUser.hasShelter}>Utilizator normal</option>
                                    <option value="3">Adăpost</option>
                                </select>
                            </div>
                            <div className="form-group" style={{ margin: "-35px 0px 0px 10px", justifyItems: "center" }}>
                                <button
                                    type="button"
                                    className={`info-btn ${showRoleInfo ? 'active' : ''}`}
                                    onClick={() => setShowRoleInfo(prev => !prev)}
                                >
                                    {showRoleInfo ? '− Ascunde detalii roluri' : '+ Vezi detalii roluri'}
                                </button>

                                <div className={`role-info-container ${showRoleInfo ? 'visible' : ''}`}>
                                    <ul className="role-info-list" style={{ justifyItems: "center" }}>
                                        <li>Adăpost - e un utilizator normal căruia i se va genera un adăpost automat.</li>
                                        <li>Datele adăpostului vor putea fi modificate ulterior.</li>
                                        <li>Un utilizator cu rol de ADMIN nu poate avea adăpost.</li>
                                    </ul>
                                </div>
                            </div>

                            <div className="modal-actions">
                                <button className="edit-modal-btn" 
                                    onClick={handleCreateOwnUser}
                                    style={{marginRight: 10}}
                                >Adaugă user</button>
                                <button
                                    className="purple-btn-close"
                                    onClick={() => {
                                        setNewUser({
                                            username: '',
                                            firstName: '',
                                            lastName: '',
                                            email: '',
                                            password: '',
                                            hasShelter: false,
                                            shelterId: '',
                                            roleId: ''
                                        });
                                        setShowModal(false);
                                        setShowRoleInfo(false);
                                    }}
                                >
                                    Renunță
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                <div className='table'>
                    {users.length === 0 ? (
                        <div className="no-data-box">
                            <p>Încă nu sunt utilizatori.</p>
                        </div>
                    ) : (
                        <>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Id</th>
                                        <th>Username</th>
                                        <th>Prenume</th>
                                        <th>Nume</th>
                                        <th>Email</th>
                                        <th>Adăpost</th>
                                        <th>Rol</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {usersToDisplay.map((user: any) => (
                                        <tr
                                            key={user.id}
                                            onClick={() => handleRowClick(user.id)}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <td>{user.id}</td>
                                            <td>{user.username}</td>
                                            <td>{user.firstName}</td>
                                            <td>{user.lastName}</td>
                                            <td>{user.email}</td>
                                            <td>{user.shelterName || 'N/A'}</td>
                                            <td>{user.roleName || 'N/A'}</td>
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
            {selectedUser && (
                <UserDetailsModal userId={selectedUser} onClose={() => setSelectedUser(null)} setToastMessage={setToastMessage} fetchUsers={fetchUsers} />
            )}
        </div>

    );
};

export default UsersPage;
