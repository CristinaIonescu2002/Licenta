import React, { useState } from 'react';
import Cropper from 'react-easy-crop';
import getCroppedImg from './cropImageUtil';
import './PetDetailsModal.css';

interface Props {
  image: string;
  onCropDone: (croppedFile: Blob) => void;
  onCancel: () => void;
}

const ImageCropper: React.FC<Props> = ({ image, onCropDone, onCancel }) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);

  const onCropComplete = (_: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  };

  const handleDone = async () => {
    const croppedBlob = await getCroppedImg(image, croppedAreaPixels);
    if (croppedBlob) onCropDone(croppedBlob);
  };

  return (
    <div className="modal-overlay">
        <div className="cropper-container">
        <Cropper
            image={image}
            crop={crop}
            zoom={zoom}
            aspect={300 / 370}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
        />
        <div className="modal-actions-cropper-container">
            <button onClick={onCancel} className="purple-btn-close">Anulează</button>
            <button onClick={handleDone} className="edit-modal-btn">Salvează</button>
        </div>
        </div>
    </div>
  );
};

export default ImageCropper;
