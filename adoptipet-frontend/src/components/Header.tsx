import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './Header.css';
import './../pages/Reusable.css'
import './../pages/TableViews.css'

interface HeaderProps {
  user: any;
}

const Header: React.FC<HeaderProps> = ({ user }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { label: 'Acasă', path: '/home' },
    ...(user?.role?.name === 'ADMIN' ? [{ label: 'Utilizatori', path: '/users' }] : []),
    ...(user?.role?.name === 'ADMIN' ? [{ label: 'Animale', path: '/admin/animals' }] : []),
    ...(user?.role?.name !== 'ADMIN' ? [{ label: 'Animale', path: '/animals' }] : []),
    { label: 'Adăposturi', path: '/shelters' },
    { label: 'Despre noi', path: '/about' },
    { label: 'Contact', path: '/contact' },
    ...(user?.role?.name === 'ADMIN' ? [{ label: 'Feedback', path: '/feedback' }] : []),
    { label: 'Profil', path: '/profile' },
    ...(user?.role?.name === 'ADAPOST' ? [{ label: 'Adăpost', path: '/my-shelter' }] : []),
    { label: 'Logout', path: '/logout' }
  ];

  return (
    <header className="main-header">
      <div className="logo-area-layout" onClick={() => navigate('/home')}>
        <img src="/logo.png" alt="AdoptiPet" className="logo-layout" />
      </div>

      <nav className="nav-menu">
        {navItems.map((item) => {
          if (item.label === 'Logout') {
            return (
              <span
                key="logout"
                className="nav-link"
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('triggerLogoutModal'));
                }}
              >
                {item.label}
              </span>
            );
          }

          return (
            <span
              key={item.path}
              className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              {item.label}
            </span>
          );
        })}
      </nav>
    </header>
  );
};

export default Header;
