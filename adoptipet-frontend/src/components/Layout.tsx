import { Outlet } from 'react-router-dom';
import { ReactNode, useEffect, useState } from 'react';
import { getCurrentUser } from '../services/authService';
import Header from './Header'; // asigură-te că e importat corect

const Layout = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('token');

      console.log('Token salvat în localStorage:', token); // DEBUG aici

      if (!token) return;

      try {
        console.log('getCurrentUser'); // DEBUG aici
        const response = await getCurrentUser();
        // console.log('2222'); // DEBUG aici
        setUser(response);
        localStorage.setItem('user', JSON.stringify(response));
      } catch (err) {
        console.warn('Nu s-a putut obține userul', err);
      }
    };

    fetchUser();
  }, []);

  return (
    <>
      <Header user={user} />
      <main>
        <Outlet />
      </main>
    </>
  );
};

export default Layout;
