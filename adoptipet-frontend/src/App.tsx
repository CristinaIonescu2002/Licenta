import { BrowserRouter , Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';

import LoginPage from './pages/login/LoginPage';
import RegisterPage from './pages/register/RegisterPage';
import HomePage from './pages/home/HomePage';
import ProfilePage from './pages/profile/ProfilePage';
import ContactPage from './pages/contact/ContactPage';
import AboutUsPage from './pages/aboutUs/AboutUsPage';
import AnimalsAdminPage from './pages/animals/admin/AnimalsPage';
import AnimalsPage from './pages/animals/user/AnimalsPage';
import FeedbackPage from './pages/feedback/FeedbackPage';
import SheltersPage from './pages/shelters/SheltersPage';
import ShelterProfilePage from './pages/shelterProfile/ShelterProfilePage';
import UsersPage from './pages/users/UsersPage';

import PrivateRoute from './components/PrivateRoute';
import Layout from './components/Layout';
import Toast from './components/Toast';
import ScrollToTop from "./components/ScrollToTop";

function App() {

  const [toastMessage, setToastMessage] = useState('');
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [shouldRedirect, setShouldRedirect] = useState(false);

  useEffect(() => {
    if (!toastMessage) return;
    const timeout = setTimeout(() => setToastMessage(''), 2500);
    return () => clearTimeout(timeout);
  }, [toastMessage]);

  useEffect(() => {
    const showModal = () => setShowLogoutModal(true);
    window.addEventListener('triggerLogoutModal', showModal);
    return () => window.removeEventListener('triggerLogoutModal', showModal);
  }, []);

  useEffect(() => {
    if (shouldRedirect) {
      const timeout = setTimeout(() => {
        setShouldRedirect(false);
      }, 100);
      return () => clearTimeout(timeout);
    }
  }, [shouldRedirect]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setShowLogoutModal(false);
    setShouldRedirect(true);
  };

  return (
    <>
    <BrowserRouter>
      <ScrollToTop />
        <Routes>
          <Route path="/" element={<LoginPage setToastMessage={setToastMessage} />} />
          <Route path="/register" element={<RegisterPage setToastMessage={setToastMessage} />} />
          {/* ProfilePage */}
          <Route element={<Layout />}>
            <Route
              path="/home"
              element={<PrivateRoute><HomePage setToastMessage={setToastMessage} /></PrivateRoute>}
            />
            <Route
              path="/profile"
              element={<PrivateRoute><ProfilePage setToastMessage={setToastMessage} /></PrivateRoute>}
            />
            <Route
              path="/contact"
              element={<PrivateRoute><ContactPage setToastMessage={setToastMessage} /></PrivateRoute>}
            />
            <Route
              path="/about"
              element={<PrivateRoute><AboutUsPage setToastMessage={setToastMessage} /></PrivateRoute>}
            />
            <Route
              path="/admin/animals"
              element={<PrivateRoute><AnimalsAdminPage setToastMessage={setToastMessage} /></PrivateRoute>}
            />
            <Route
              path="/animals"
              element={<PrivateRoute><AnimalsPage setToastMessage={setToastMessage} /></PrivateRoute>}
            />
            <Route
              path="/feedback"
              element={<PrivateRoute><FeedbackPage setToastMessage={setToastMessage} /></PrivateRoute>}
            />
            <Route
              path="/shelters"
              element={<PrivateRoute><SheltersPage setToastMessage={setToastMessage} /></PrivateRoute>}
            />
            <Route
              path="/my-shelter"
              element={<PrivateRoute><ShelterProfilePage setToastMessage={setToastMessage} /></PrivateRoute>}
            />
            <Route
              path="/users"
              element={<PrivateRoute><UsersPage setToastMessage={setToastMessage} /></PrivateRoute>}
            />
          </Route>
        </Routes>
        {shouldRedirect && <Navigate to="/" replace />}

        {toastMessage && (
          <Toast
            key={toastMessage}
            message={toastMessage}
            onClose={() => setToastMessage('')}
          />
        )}

        {showLogoutModal && (
          <div className="modal-overlay">
            <div className="confirm-overlay">
              <div className="confirm-modal">
                <p>Sigur vrei să te deloghezi?</p>
                <div className="confirm-actions">
                  <button className="red-btn" onClick={handleLogout}>Da, deloghează-mă</button>
                  <button className="purple-btn" onClick={() => setShowLogoutModal(false)}>Anulează</button>
                </div>
              </div>
            </div>
          </div>
        )}
    </BrowserRouter>

    </>
  );
}

export default App;
