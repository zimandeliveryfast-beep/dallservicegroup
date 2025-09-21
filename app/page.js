'use client';

import { useState, useRef, useEffect } from 'react';
import dynamic from 'next/dynamic';
import ErrorBoundary from '../components/ErrorBoundary';
// Supprimer l'import de MobileOnly

// Import dynamique avec gestion d'erreur
const CameraCapture = dynamic(
  () => import('../components/CameraCapture').catch(() => ({ 
    default: () => <div>Erreur de chargement de la caméra</div> 
  })),
  { ssr: false }
);

const InvoiceForm = dynamic(
  () => import('../components/InvoiceForm').catch(() => ({ 
    default: () => <div>Erreur de chargement du formulaire</div> 
  })),
  { ssr: false }
);

const InvoicePreview = dynamic(
  () => import('../components/InvoicePreview').catch(() => ({ 
    default: () => <div>Erreur de chargement de l'aperçu</div> 
  })),
  { ssr: false }
);

const WhatsAppButton = dynamic(
  () => import('../components/WhatsAppButton').catch(() => ({ 
    default: () => <div>Erreur de chargement du bouton WhatsApp</div> 
  })),
  { ssr: false }
);

export default function Home() {
  const [photo, setPhoto] = useState(null);
  const [invoiceData, setInvoiceData] = useState({
    shopName: '',
    articleName: '',
    amount: '',
    recipientName: '',
    deliveryCompany: 'Ziman Deli',
  });
  const [step, setStep] = useState(1);
  const [isClient, setIsClient] = useState(false);
  const invoiceRef = useRef();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handlePhotoCapture = (imageData) => {
    setPhoto(imageData);
    setStep(2);
  };

  const handleFormSubmit = (data) => {
    setInvoiceData({ ...data, photo });
    setStep(3);
  };

  const handleEdit = () => {
    setStep(2);
  };

  if (!isClient) {
    // Pendant le rendu côté serveur, affichez un simple loader ou rien
    return (
      <div className="container">
        <header className="header">
          <div className="logo-container">
            <div className="logo-placeholder">Chargement...</div>
          </div>
        </header>
        <main className="main">
          <div className="step">
            <p>Chargement de l'application...</p>
          </div>
        </main>
        <footer className="footer">
          <p>© {new Date().getFullYear()} Dall Services Group</p>
        </footer>
      </div>
    );
  }

  return (
    // SUPPRIMER le wrapper MobileOnly
    <ErrorBoundary>
      <div className="container">
        <header className="header">
          <div className="logo-container">
            <img 
              src="/logos/20250921_113252_0000.png" 
              alt="Logo Ziman Deli" 
              className="company-logo-header"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+CiAgPHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzY2NiIgdGV4dC1hbmNob3I9Im1iZGRsZSIgZHk9Ii4zZW0iPkxvZ28gWmltYW4gRGVsaTwvdGV4dD4KPC9zdmc+";
              }}
            />
          </div>
        </header>
        
        <main className="main">
          {step === 1 && (
            <div className="step">
              <h2>PHOTO DE L'ARTICLE VENDU</h2>
              <CameraCapture onCapture={handlePhotoCapture} />
            </div>
          )}

          {step === 2 && (
            <div className="step">
              <h2>Étape 2: Remplir les informations de la facture</h2>
              <InvoiceForm 
                onSubmit={handleFormSubmit} 
                initialData={invoiceData}
                onBack={() => setStep(1)}
              />
            </div>
          )}

          {step === 3 && (
            <div className="step">
              <h2>Étape 3: Aperçu et envoi</h2>
              <div ref={invoiceRef}>
                <InvoicePreview data={invoiceData} />
              </div>
              <div className="action-buttons">
                <button onClick={handleEdit} className="edit-button">
                  Modifier
                </button>
                <WhatsAppButton 
                  invoiceData={invoiceData} 
                  invoiceRef={invoiceRef} 
                />
              </div>
            </div>
          )}
        </main>

        <footer className="footer">
          <p>© {new Date().getFullYear()} Dall Services Group - Application Mobile</p>
        </footer>
      </div>
    </ErrorBoundary>
    // SUPPRIMER la fermeture du wrapper MobileOnly
  );
}