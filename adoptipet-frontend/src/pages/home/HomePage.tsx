import React from 'react';
import { useNavigate } from 'react-router-dom';
import './HomePage.css';

interface Props {
  setToastMessage: (msg: string) => void;
}

const HomePage: React.FC<Props> = ({ setToastMessage }) => {
    const navigate = useNavigate();
  
    return (
      <>
        <div className="home-container">
          <div className="home-left">
            <img src="/dog-cat.png" alt="Animale" className="home-image" />
          </div>
          <div className="home-right">
            <h2>Fă-ți un prieten nou</h2>
            <p>
              Adopția schimbă vieți. Alege să oferi un cămin unui suflet care te va iubi necondiționat.
              Împreună putem reduce numărul animalelor fără adăpost și putem crea legături pe viață.
            </p>
            <button className="home-button" onClick={() => navigate("/about")}>
              Află mai multe
            </button>
          </div>
          <img src="/paw.png" className="paw paw-home" alt="Paw decorativ" />
        </div>
      </>
    );
  };

export default HomePage;
