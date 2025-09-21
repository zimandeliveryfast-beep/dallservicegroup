'use client';
import { useState, useRef } from 'react';
import Head from 'next/head';
import CameraCapture from '../components/CameraCapture';
import InvoiceForm from '../components/InvoiceForm';
import InvoicePreview from '../components/InvoicePreview';
import WhatsAppButton from '../components/WhatsAppButton';

export default function Home() {
  const [photo, setPhoto] = useState(null);
  const [invoiceData, setInvoiceData] = useState({
    shopName: '',
    articleName: '',
    amount: '',
    recipientName: '',
    deliveryCompany: 'Dall Services Group',
  });
  const [step, setStep] = useState(1); // 1: Photo, 2: Formulaire, 3: Aperçu
  const invoiceRef = useRef();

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

  const skipPhoto = () => {
    setPhoto(null);
    setStep(2);
  };

  return (
    <div className="container">
      <Head>
        <title>Dall Services Group - Facturation Numérique</title>
        <meta name="description" content="Système de facturation numérique Dall Services Group" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <header className="header">
        <div className="header-content">
          <div className="logo-section">
            <h1>Dall Services Group</h1>
            <p>Facturation Numérique Professionnelle</p>
          </div>
          <div className="step-indicator">
            <div className={`step-circle ${step >= 1 ? 'active' : ''}`}>1</div>
            <div className={`step-circle ${step >= 2 ? 'active' : ''}`}>2</div>
            <div className={`step-circle ${step >= 3 ? 'active' : ''}`}>3</div>
          </div>
        </div>
      </header>

      <main className="main">
        {step === 1 && (
          <div className="step">
            <h2>📸 Photo de l'article</h2>
            <p className="step-description">Prenez une photo ou téléchargez une image de l'article</p>
            
            <CameraCapture onCapture={handlePhotoCapture} />
            
            <div className="photo-options">
              <button onClick={skipPhoto} className="skip-button">
                📋 Passer sans photo
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="step">
            <h2>📝 Détails de la facture</h2>
            <p className="step-description">Remplissez les informations de la vente</p>
            
            <InvoiceForm 
              onSubmit={handleFormSubmit} 
              initialData={invoiceData}
              onBack={() => setStep(1)}
              hasPhoto={!!photo}
            />
          </div>
        )}

        {step === 3 && (
          <div className="step">
            <h2>👀 Aperçu final</h2>
            <p className="step-description">Vérifiez et envoyez la facture</p>
            
            <div ref={invoiceRef}>
              <InvoicePreview data={invoiceData} />
            </div>
            
            <div className="action-buttons">
              <button onClick={handleEdit} className="edit-button">
                ✏️ Modifier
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
        <div className="footer-content">
          <p>© {new Date().getFullYear()} Dall Services Group - Tous droits réservés</p>
          <div className="footer-info">
            <span>📞 +225 XX XX XX XX</span>
            <span>📧 contact@dallservicesgroup.com</span>
          </div>
        </div>
      </footer>

      <style jsx>{`
        .container {
          min-height: 100vh;
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
        }

        .header {
          background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%);
          color: white;
          padding: 1.5rem 0;
          box-shadow: 0 4px 15px rgba(0,0,0,0.1);
        }

        .header-content {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .logo-section h1 {
          font-size: 2.2rem;
          margin: 0;
          color: white;
          font-weight: 700;
        }

        .logo-section p {
          margin: 0.5rem 0 0 0;
          opacity: 0.9;
          font-size: 1rem;
        }

        .step-indicator {
          display: flex;
          gap: 1rem;
        }

        .step-circle {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: rgba(255,255,255,0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          border: 2px solid rgba(255,255,255,0.3);
          transition: all 0.3s ease;
        }

        .step-circle.active {
          background: #4cd964;
          border-color: white;
          color: white;
        }

        .main {
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem;
        }

        .step {
          background: white;
          padding: 2.5rem;
          border-radius: 20px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.08);
          margin-bottom: 2rem;
          border: 1px solid #e0e0e0;
        }

        .step h2 {
          color: #6a11cb;
          margin-bottom: 0.5rem;
          font-size: 1.8rem;
          font-weight: 600;
        }

        .step-description {
          color: #666;
          margin-bottom: 2rem;
          font-size: 1.1rem;
        }

        .photo-options {
          text-align: center;
          margin-top: 2rem;
        }

        .skip-button {
          background: #95a5a6;
          color: white;
          border: none;
          padding: 1rem 2rem;
          border-radius: 10px;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .skip-button:hover {
          background: #7f8c8d;
          transform: translateY(-2px);
        }

        .action-buttons {
          display: flex;
          gap: 1rem;
          justify-content: center;
          margin-top: 2rem;
          flex-wrap: wrap;
        }

        .edit-button {
          background: #95a5a6;
          color: white;
          border: none;
          padding: 1rem 2rem;
          border-radius: 10px;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .edit-button:hover {
          background: #7f8c8d;
          transform: translateY(-2px);
        }

        .footer {
          background: #2c3e50;
          color: white;
          padding: 2rem 0;
          margin-top: auto;
        }

        .footer-content {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 2rem;
          text-align: center;
        }

        .footer-info {
          margin-top: 1rem;
          display: flex;
          justify-content: center;
          gap: 2rem;
          flex-wrap: wrap;
        }

        @media (max-width: 768px) {
          .header-content {
            flex-direction: column;
            text-align: center;
          }

          .main {
            padding: 1rem;
          }

          .step {
            padding: 1.5rem;
          }

          .step h2 {
            font-size: 1.5rem;
          }

          .action-buttons {
            flex-direction: column;
          }

          .footer-info {
            flex-direction: column;
            gap: 0.5rem;
          }
        }
      `}</style>
    </div>
  );
}