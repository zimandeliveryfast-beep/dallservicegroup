'use client';

import { useState, useRef, useEffect } from 'react';

const CameraCapture = ({ onCapture }) => {
  const [photo, setPhoto] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasCameraAccess, setHasCameraAccess] = useState(false);
  const [isSafari, setIsSafari] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef();
  const canvasRef = useRef();
  const streamRef = useRef(null);

  // Détection du navigateur
  useEffect(() => {
    const userAgent = navigator.userAgent;
    const isIOS = /iPad|iPhone|iPod/.test(userAgent);
    const isSafari = userAgent.includes('Safari') && !userAgent.includes('Chrome');
    setIsSafari(isIOS && isSafari);
  }, []);

  const startCamera = async () => {
    setIsLoading(true);
    setError(null);
    setShowCamera(true);
    
    try {
      // Arrêter le stream existant
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      // Contraintes spécifiques pour Safari
      const constraints = isSafari ? {
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      } : {
        video: {
          facingMode: 'environment',
          width: { min: 640, ideal: 1280, max: 1920 },
          height: { min: 480, ideal: 720, max: 1080 }
        }
      };

      console.log('🎥 Démarrage de la caméra...');
      
      // Vérifier d'abord les permissions
      try {
        if (navigator.permissions && !isSafari) {
          const permissions = await navigator.permissions.query({ name: 'camera' });
          if (permissions.state === 'denied') {
            throw new Error('Permissions refusées');
          }
        }
      } catch (permError) {
        console.log('API Permissions non supportée, continuation...');
      }
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      setHasCameraAccess(true);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        
        // Solution spécifique pour Safari
        if (isSafari) {
          videoRef.current.playsInline = true;
          videoRef.current.setAttribute('playsinline', 'true');
          videoRef.current.setAttribute('webkit-playsinline', 'true');
        }
        
        // Attendre que la vidéo soit prête avec timeout
        await new Promise((resolve, reject) => {
          const timer = setTimeout(() => {
            reject(new Error('Timeout de chargement de la caméra'));
          }, 8000);
          
          const onLoaded = () => {
            clearTimeout(timer);
            videoRef.current.play()
              .then(resolve)
              .catch(err => {
                console.error('Erreur lecture vidéo:', err);
                resolve();
              });
          };
          
          if (videoRef.current.readyState >= 3) {
            onLoaded();
          } else {
            videoRef.current.onloadedmetadata = onLoaded;
          }
          
          videoRef.current.onerror = () => {
            clearTimeout(timer);
            reject(new Error('Erreur de chargement vidéo'));
          };
        });
      }
      
    } catch (err) {
      console.error('❌ Erreur caméra:', err);
      
      if (err.name === 'NotAllowedError') {
        setError('Permission refusée. Veuillez autoriser l\'accès à la caméra.');
      } else if (err.name === 'NotFoundError' || err.name === 'OverconstrainedError') {
        setError('Caméra non disponible. Tentative avec caméra avant...');
        await tryFallbackCamera();
      } else if (err.message.includes('Timeout')) {
        setError('La caméra met trop de temps à répondre. Veuillez réessayer.');
      } else {
        setError('Impossible d\'accéder à la caméra: ' + err.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const tryFallbackCamera = async () => {
    try {
      const fallbackConstraints = isSafari ? { 
        video: true
      } : { 
        video: { facingMode: 'user' }
      };
      
      const fallbackStream = await navigator.mediaDevices.getUserMedia(fallbackConstraints);
      streamRef.current = fallbackStream;
      setHasCameraAccess(true);
      
      if (videoRef.current) {
        videoRef.current.srcObject = fallbackStream;
        
        if (isSafari) {
          videoRef.current.playsInline = true;
          videoRef.current.setAttribute('playsinline', 'true');
          videoRef.current.setAttribute('webkit-playsinline', 'true');
        }
        
        await videoRef.current.play();
      }
    } catch (fallbackError) {
      console.error('❌ Fallback échoué:', fallbackError);
      setError('Aucune caméra disponible. Vérifiez les permissions.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      setHasCameraAccess(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current && streamRef.current) {
      const context = canvasRef.current.getContext('2d');
      const video = videoRef.current;
      
      const targetWidth = isSafari ? video.videoWidth : 720;
      const targetHeight = isSafari ? video.videoHeight : 1280;
      
      canvasRef.current.width = targetWidth;
      canvasRef.current.height = targetHeight;
      
      context.drawImage(video, 0, 0, targetWidth, targetHeight);
      
      const imageData = canvasRef.current.toDataURL('image/png', 0.9);
      setPhoto(imageData);
      
      stopCamera();
    }
  };

  const retakePhoto = () => {
    setPhoto(null);
    setShowCamera(false);
    stopCamera();
  };

  const confirmPhoto = () => {
    if (photo) {
      onCapture(photo);
    }
  };

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPhoto(e.target.result);
        onCapture(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const skipPhoto = () => {
    onCapture(null);
  };

  const SafariInstructions = () => (
    <div className="safari-instructions">
      <h4>Instructions pour Safari:</h4>
      <ol>
        <li>Autorisez l'accès à la caméra quand Safari le demande</li>
        <li>Si aucune demande n'apparaît, allez dans Réglages → Safari → Appareil photo</li>
        <li>Assurez-vous que l'option "Demander" ou "Autoriser" est activée</li>
      </ol>
    </div>
  );

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div className="camera-container">
      <div className="orientation-warning">
        ⚠️ Pour une meilleure expérience, utilisez le mode portrait
      </div>
      
      {error && (
        <div className="camera-error">
          <p>❌ {error}</p>
          {isSafari && <SafariInstructions />}
          <div className="error-actions">
            <button onClick={startCamera} className="btn-primary">
              🔄 Réessayer
            </button>
            <button onClick={skipPhoto} className="btn-secondary">
              Continuer sans photo
            </button>
          </div>
        </div>
      )}

      {!showCamera && !photo && !error ? (
        <div className="initial-options">
          <h3>Choisissez une option pour l'article</h3>
          <div className="options-grid">
            <button onClick={startCamera} className="option-btn primary">
              <span className="option-icon">📸</span>
              <span className="option-text">Prendre une photo</span>
              <span className="option-desc">Utiliser l'appareil photo</span>
            </button>
            
            <label htmlFor="file-upload" className="option-btn secondary">
              <span className="option-icon">📁</span>
              <span className="option-text">Télécharger une image</span>
              <span className="option-desc">Depuis votre galerie</span>
            </label>
            <input
              id="file-upload"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="file-input"
            />
            
            <button onClick={skipPhoto} className="option-btn tertiary">
              <span className="option-icon">📋</span>
              <span className="option-text">Continuer sans image</span>
              <span className="option-desc">Passer cette étape</span>
            </button>
          </div>
        </div>
      ) : showCamera && !photo ? (
        <>
          <div className="video-container">
            {isLoading ? (
              <div className="camera-loading">
                <div className="spinner"></div>
                <p>Chargement de la caméra...</p>
                {isSafari && <p>Vérifiez les permissions de caméra</p>}
              </div>
            ) : hasCameraAccess ? (
              <>
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  muted 
                  className="camera-video"
                  style={isSafari ? { objectFit: 'contain' } : {}}
                />
                <canvas ref={canvasRef} style={{ display: 'none' }} />
              </>
            ) : (
              <div className="camera-placeholder">
                <div className="camera-icon">
                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                    <circle cx="12" cy="13" r="4"/>
                  </svg>
                </div>
                <p>Appuyez sur "Activer la caméra" pour commencer</p>
                {isSafari && (
                  <p className="safari-note">
                    Safari demandera l'autorisation d'accéder à la caméra
                  </p>
                )}
              </div>
            )}
          </div>
          
          <div className="camera-controls">
            {!hasCameraAccess && !isLoading && (
              <button onClick={startCamera} className="btn-primary">
                📷 Activer la caméra
              </button>
            )}
            
            {hasCameraAccess && !isLoading && (
              <button onClick={capturePhoto} className="btn-primary capture-btn">
                📸 Prendre la photo
              </button>
            )}
            
            <button onClick={() => setShowCamera(false)} className="btn-secondary">
              ← Retour
            </button>
          </div>
        </>
      ) : photo ? (
        <>
          <div className="photo-preview">
            <img src={photo} alt="Aperçu de l'article" className="preview-image" />
            <p className="preview-label">Aperçu de la photo</p>
          </div>
          
          <div className="photo-controls">
            <button onClick={retakePhoto} className="btn-secondary">
              ↻ Reprendre
            </button>
            <button onClick={confirmPhoto} className="btn-primary">
              ✓ Confirmer la photo
            </button>
          </div>
        </>
      ) : null}

      <style jsx>{`
        .camera-container {
          background: white;
          padding: 2rem;
          border-radius: 15px;
          box-shadow: 0 4px 20px rgba(106, 17, 203, 0.1);
          border: 2px solid #e9ecef;
        }

        .orientation-warning {
          background: #ffeaa7;
          color: #d35400;
          padding: 0.75rem;
          border-radius: 8px;
          text-align: center;
          margin-bottom: 1rem;
          font-weight: 500;
        }

        .initial-options {
          text-align: center;
        }

        .initial-options h3 {
          color: #6a11cb;
          margin-bottom: 2rem;
          font-size: 1.3rem;
        }

        .options-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
          margin-bottom: 1rem;
        }

        .option-btn {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 2rem 1.5rem;
          border: 2px solid #e9ecef;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.3s ease;
          background: white;
          text-align: center;
        }

        .option-btn:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
        }

        .option-btn.primary {
          border-color: #6a11cb;
          background: linear-gradient(135deg, #6a11cb15, #2575fc15);
        }

        .option-btn.secondary {
          border-color: #4cd964;
          background: linear-gradient(135deg, #4cd96415, #3cb85415);
        }

        .option-btn.tertiary {
          border-color: #95a5a6;
          background: linear-gradient(135deg, #95a5a615, #7f8c8d15);
        }

        .option-icon {
          font-size: 2.5rem;
          margin-bottom: 1rem;
        }

        .option-text {
          font-weight: 600;
          font-size: 1.1rem;
          margin-bottom: 0.5rem;
          color: #2c3e50;
        }

        .option-desc {
          font-size: 0.9rem;
          color: #7f8c8d;
        }

        .camera-error {
          text-align: center;
          padding: 1.5rem;
          background: #fff3f3;
          border-radius: 10px;
          border: 1px solid #ffcdd2;
        }

        .error-actions {
          display: flex;
          gap: 1rem;
          justify-content: center;
          margin-top: 1rem;
          flex-wrap: wrap;
        }

        .btn-primary {
          background: linear-gradient(135deg, #6a11cb, #2575fc);
          color: white;
          border: none;
          padding: 1rem 1.5rem;
          border-radius: 8px;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(106, 17, 203, 0.3);
        }

        .btn-secondary {
          background: #95a5a6;
          color: white;
          border: none;
          padding: 1rem 1.5rem;
          border-radius: 8px;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn-secondary:hover {
          background: #7f8c8d;
          transform: translateY(-2px);
        }

        .file-input {
          display: none;
        }

        .video-container {
          width: 100%;
          height: 400px;
          background: #000;
          border-radius: 12px;
          overflow: hidden;
          margin-bottom: 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        }

        .camera-video {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .camera-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: white;
          height: 100%;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #f3f3f3;
          border-top: 4px solid #6a11cb;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 1rem;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .camera-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: white;
          height: 100%;
          text-align: center;
          padding: 2rem;
        }

        .camera-icon {
          margin-bottom: 1rem;
          opacity: 0.7;
        }

        .safari-note {
          font-size: 0.8rem;
          margin-top: 0.5rem;
          opacity: 0.8;
        }

        .camera-controls {
          display: flex;
          gap: 1rem;
          justify-content: center;
          flex-wrap: wrap;
        }

        .capture-btn {
          background: #4cd964 !important;
        }

        .capture-btn:hover {
          background: #3cb854 !important;
        }

        .photo-preview {
          text-align: center;
          margin-bottom: 1.5rem;
        }

        .preview-image {
          max-width: 100%;
          max-height: 400px;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
          border: 3px solid #6a11cb;
        }

        .preview-label {
          margin-top: 0.5rem;
          color: #666;
          font-size: 0.9rem;
        }

        .photo-controls {
          display: flex;
          gap: 1rem;
          justify-content: center;
          flex-wrap: wrap;
        }

        .safari-instructions {
          background: #e8f4f8;
          padding: 1rem;
          border-radius: 8px;
          margin: 1rem 0;
          border-left: 4px solid #3498db;
        }

        .safari-instructions h4 {
          margin: 0 0 0.5rem 0;
          color: #2c3e50;
        }

        .safari-instructions ol {
          margin: 0;
          padding-left: 1.5rem;
        }

        .safari-instructions li {
          margin-bottom: 0.25rem;
          font-size: 0.9rem;
        }

        @media (max-width: 768px) {
          .camera-container {
            padding: 1.5rem;
          }

          .options-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }

          .option-btn {
            padding: 1.5rem 1rem;
          }

          .video-container {
            height: 300px;
          }

          .error-actions {
            flex-direction: column;
          }

          .btn-primary, .btn-secondary {
            width: 100%;
          }

          .camera-controls, .photo-controls {
            flex-direction: column;
          }

          .preview-image {
            max-height: 300px;
          }
        }
      `}</style>
    </div>
  );
};

export default CameraCapture;