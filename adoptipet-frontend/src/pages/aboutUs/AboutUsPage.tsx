import React from 'react';
import './AboutUsPage.css';

interface Props {
  setToastMessage: (msg: string) => void;
}

const AboutUsPage: React.FC<Props> = ({ setToastMessage }) => {
  return (
    <div className="about-container">
      <div className="about-card">
        <h2>Despre noi</h2>

        <div className="about-row" style={{marginBottom: 0}}>
          <p>
            AdoptiPet este o platformă creată din dragoste pentru animale și din dorința de a face
            procesul de adopție mai accesibil, sigur și transparent.
          </p>
          <img src="/about1.png" alt="Cățel și pisică" />
        </div>

        <div className="about-row">
          <img src="/about2.png" style={{width: '45%'}} alt="Pisică relaxată" />
          <p>
            Ne dedicăm conectării dintre persoane care doresc să ofere un cămin iubitor și
            adăposturile sau persoanele care îngrijesc animale aflate în nevoie.
          </p>
        </div>

        <div className="about-row" style={{marginBottom: 0, paddingTop: 20}}>
          <p>
            Fie că vrei să adopți un prieten loial, să oferi un animal spre adopție sau pur și simplu
            să descoperi povești emoționante ale celor salvați, AdoptiPet este locul în care pasiunea
            pentru animale întâlnește tehnologia.
          </p>
        </div>

        <div className="about-row">
          <p>
            Cu o interfață prietenoasă și funcționalități moderne, platforma noastră susține o comunitate
            implicată, responsabilă și iubitoare de necuvântătoare.
          </p>
          <img src="/about3.png" style={{width: 300}} alt="Cățel" />
        </div>
      </div>

      {/* Labute decorative */}
      <img src="/paw.png" className="paw paw1" alt="paw" />
      <img src="/paw.png" className="paw paw2" alt="paw" />
      <img src="/paw.png" className="paw paw3" alt="paw" />
      <img src="/paw.png" className="paw paw4" alt="paw" />
      <img src="/paw.png" className="paw paw5" alt="paw" />
      <img src="/paw.png" className="paw paw6" alt="paw" />
    </div>
  );
};

export default AboutUsPage;
