import React, { useEffect } from 'react';
import './Toast.css';

interface Props {
  message: string;
  onClose: () => void;
}

const Toast: React.FC<Props> = ({ message, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 2000);
    return () => clearTimeout(timer);
  }, [message]); // asigură că se reactivează la fiecare mesaj nou

  return (
    <div className="toast-container">
      {message}
    </div>
  );
};

export default Toast;