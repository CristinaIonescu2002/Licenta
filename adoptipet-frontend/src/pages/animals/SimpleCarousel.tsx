import React, { useState } from 'react';
import './SimpleCarousel.css';

interface MediaFile {
    id: string;
    fileName: string;
    contentType: string;
    url: string;
}

const SimpleCarousel: React.FC<{
    mediaFiles: MediaFile[];
    selectedIndex: number;
    onClose: () => void;
}> = ({ mediaFiles, selectedIndex, onClose }) => {
    const [currentIndex, setCurrentIndex] = useState(selectedIndex);

    const goToPrevious = () => {
        setCurrentIndex(prev => prev === 0 ? mediaFiles.length - 1 : prev - 1);
    };

    const goToNext = () => {
        setCurrentIndex(prev => prev === mediaFiles.length - 1 ? 0 : prev + 1);
    };

    const currentFile = mediaFiles[currentIndex];

    return (
        <div className="carousel-modal-overlay">
            <div className="carousel-modal">

                <button className="close-button-modal carousel" onClick={onClose}>
                    <span className='close-button-modal-text carousel'>x</span>
                </button>
                
                {mediaFiles.length > 1 && (
                    <button className="carousel-nav carousel-prev" onClick={goToPrevious}>
                        <span className='carousel-text'>&#8249;</span>
                    </button>
                )}
                
                <div className="carousel-content">
                    {currentFile.contentType.startsWith('image') ? (
                        <img 
                            src={currentFile.url} 
                            alt={currentFile.fileName}
                            className="carousel-media"
                        />
                    ) : (
                        <video 
                            controls 
                            className="carousel-media"
                        >
                            <source src={currentFile.url} type={currentFile.contentType} />
                        </video>
                    )}
                    {/* <div className="carousel-caption">{currentFile.fileName}</div> */}
                </div>
                
                {mediaFiles.length > 1 && (
                    <button className="carousel-nav carousel-next" onClick={goToNext}>
                        <span className='carousel-text'>&#8250;</span>
                    </button>
                )}
                
                {mediaFiles.length > 1 && (
                    <div className="carousel-indicators">
                        {mediaFiles.map((_, index) => (
                            <button
                                key={index}
                                className={`carousel-indicator ${index === currentIndex ? 'active' : ''}`}
                                onClick={() => setCurrentIndex(index)}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SimpleCarousel;