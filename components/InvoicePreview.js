import { useRef } from 'react';

const InvoicePreview = ({ data }) => {
  const invoiceRef = useRef();
  
  // Générer des informations de facture
  const invoiceNumber = `DSG-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
  const currentDate = new Date().toLocaleDateString('fr-FR');
  const currentTime = new Date().toLocaleTimeString('fr-FR', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
  
  // Calcul des totaux
  const amount = parseInt(data.amount) || 0;
  const deliveryFee = parseInt(data.deliveryFee) || 0;
  const total = amount + deliveryFee;

  return (
    <div className="invoice-proforma" ref={invoiceRef}>
      {/* En-tête de la facture avec logo */}
      <div className="invoice-header">
        <div className="company-info">
          <div className="company-logo-header">
            <div className="agency-logo">
              <div className="logo-container">
                <img 
                  src="/logos/20250921_113252_0000.png" 
                  alt="Dall Services Group Logo" 
                  className="company-logo-img"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjYwIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgogIDxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiM2YTExY2IiLz4KICA8dGV4dCB4PSI1MCUiIHk9IjUwJSIgZm9udC1mYW1pbHk9IkFyaWFsLCBzYW5zLXNlcmlmIiBmb250LXNpemU9IjE4IiBmaWxsPSJ3aGl0ZSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iIGZvbnQtd2VpZ2h0PSJib2xkIj5EQUxMIFNFUlZJQ0VTIEdST1VQPC90ZXh0Pgo8L3N2Zz4=";
                  }}
                />
              </div>
              <div className="agency-info">
                <p className="agency-phone">📞 +225 27 34 77 47 16</p>
                <p className="agency-email">📧 contact@dallservicesgroup.com</p>
              </div>
            </div>
          </div>
          <div className="company-details">
            <p>Services Professionnels & Solutions Intégrées</p>
            <p>Abidjan, Côte d'Ivoire</p>
          </div>
        </div>
        
        <div className="invoice-meta">
          <div className="invoice-number">
            <strong>FACTURE N°: {invoiceNumber}</strong>
          </div>
          <div className="invoice-dates">
            <p>Date: {currentDate}</p>
            <p>Heure: {currentTime}</p>
          </div>
        </div>
      </div>

      {/* Informations du client avec photo */}
      <div className="client-section">
        <div className="client-info">
          <h3>INFORMATIONS CLIENT</h3>
          <div className="client-details">
            <p><strong>👤 {data.recipientName}</strong></p>
            {data.clientPhone && (
              <p>📞 {data.clientPhone}</p>
            )}
            {data.clientAddress && (
              <p>📍 {data.clientAddress}</p>
            )}
            <p>🏪 {data.shopName}</p>
          </div>
        </div>
        
        {data.photo && data.photo !== 'placeholder-image' && (
          <div className="client-photo">
            <h3>PHOTO DE L'ARTICLE</h3>
            <div className="photo-container">
              <img 
                src={data.photo} 
                alt="Article vendu" 
                className="receipt-photo"
              />
              <p>📸 Photo de l'article</p>
            </div>
          </div>
        )}
      </div>

      {/* Détails de la transaction */}
      <div className="delivery-info">
        <h3>DÉTAILS DE LA TRANSACTION</h3>
        <div className="delivery-details">
          <p><strong>📦 Article vendu:</strong> {data.articleName}</p>
          <p><strong>📅 Date de vente:</strong> {currentDate}</p>
          <p><strong>💳 Mode de paiement:</strong> 
            <span className="payment-badge">
              {data.paymentMethod} ✅
            </span>
          </p>
          <p><strong>🏢 Entreprise:</strong> Dall Services Group</p>
        </div>
      </div>

      {/* Tableau des articles */}
      <div className="items-section">
        <h3>DÉTAIL FINANCIER</h3>
        <table className="items-table">
          <thead>
            <tr>
              <th>DESCRIPTION</th>
              <th>PRIX UNITAIRE</th>
              <th>QUANTITÉ</th>
              <th>MONTANT</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{data.articleName}</td>
              <td>{amount.toLocaleString('fr-FR')} FCFA</td>
              <td>1</td>
              <td>{amount.toLocaleString('fr-FR')} FCFA</td>
            </tr>
            {deliveryFee > 0 && (
              <tr className="summary-row">
                <td colSpan="3">Frais de service/delivery</td>
                <td>{deliveryFee.toLocaleString('fr-FR')} FCFA</td>
              </tr>
            )}
            <tr className="total-row">
              <td colSpan="3"><strong>TOTAL À PAYER</strong></td>
              <td><strong>{total.toLocaleString('fr-FR')} FCFA</strong></td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Conditions de paiement */}
      <div className="payment-info">
        <h3>MODES DE PAIEMENT ACCEPTÉS</h3>
        <div className="payment-methods">
          <div className="payment-method">
            <span className="payment-icon">📱</span>
            <span>Wave</span>
          </div>
          <div className="payment-method">
            <span className="payment-icon">📱</span>
            <span>Orange Money</span>
          </div>
          <div className="payment-method">
            <span className="payment-icon">📱</span>
            <span>MTN Money</span>
          </div>
          <div className="payment-method">
            <span className="payment-icon">📱</span>
            <span>Moov Money</span>
          </div>
          <div className="payment-method">
            <span className="payment-icon">💵</span>
            <span>Espèces</span>
          </div>
        </div>
      </div>

      {/* Pied de page */}
      <div className="invoice-footer">
        <div className="client-confirmation">
          <p><strong>Client:</strong> {data.recipientName}</p>
          <p><strong>Reconnu conforme par le client</strong></p>
        </div>
        
        <div className="footer-notes">
          <div className="company-signature">
            <p><strong>DALL SERVICES GROUP</strong></p>
            <p><strong>Service Commercial</strong></p>
          </div>
          
          <div className="contact-info">
            <p>📞 +225 27 34 77 47 16</p>
            <p>📧 contact@dallservicesgroup.com</p>
            <p>📍 Abidjan, Côte d'Ivoire</p>
          </div>
          
          <p className="legal-text">
            Cette facture est établie par Dall Services Group et fait foi de transaction commerciale.
            Merci pour votre confiance!
          </p>
        </div>
      </div>
    </div>
  );
};

export default InvoicePreview;