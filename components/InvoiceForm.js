'use client';

import { useState, useEffect } from 'react';

const InvoiceForm = ({ onSubmit, initialData, onBack, hasPhoto }) => {
  const [formData, setFormData] = useState({
    ...initialData,
    shopName: 'Dall Services Group',
    paymentMethod: initialData.paymentMethod || '',
    deliveryFee: initialData.deliveryFee || '0',
    articleName: initialData.articleName || '',
    amount: initialData.amount || '',
    saleType: initialData.saleType || 'inStore' // 'inStore' ou 'delivery'
  });

  // Options de paiement
  const paymentOptions = ['Wave', 'Orange Money', 'MTN Money', 'Moov Money', 'Espèces'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePaymentSelect = (method) => {
    setFormData(prev => ({
      ...prev,
      paymentMethod: method
    }));
  };

  const handleSaleTypeChange = (type) => {
    setFormData(prev => ({
      ...prev,
      saleType: type,
      // Réinitialiser les frais de livraison si on passe en magasin
      deliveryFee: type === 'inStore' ? '0' : prev.deliveryFee
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation des champs obligatoires
    const requiredFields = ['articleName', 'amount', 'recipientName', 'paymentMethod'];
    
    // Ajouter deliveryFee si c'est une livraison
    if (formData.saleType === 'delivery') {
      requiredFields.push('deliveryFee');
    }
    
    const missingFields = requiredFields.filter(field => !formData[field]);
    
    if (missingFields.length > 0) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }
    
    // Validation du montant
    if (parseInt(formData.amount) <= 0) {
      alert('Le montant de l\'article doit être supérieur à 0');
      return;
    }
    
    // Validation des frais de livraison si applicable
    if (formData.saleType === 'delivery' && parseInt(formData.deliveryFee) < 0) {
      alert('Les frais de livraison ne peuvent pas être négatifs');
      return;
    }
    
    onSubmit(formData);
  };

  // Calculer le montant total
  const calculateTotalAmount = () => {
    const articleAmount = parseInt(formData.amount || 0);
    const deliveryFee = formData.saleType === 'delivery' ? parseInt(formData.deliveryFee || 0) : 0;
    return articleAmount + deliveryFee;
  };

  return (
    <form onSubmit={handleSubmit} className="invoice-form">
      {/* Section Type de vente */}
      <div className="form-section">
        <h3>🏪 Type de Vente</h3>
        
        <div className="sale-type-selection">
          <label>Type de transaction *</label>
          <div className="sale-type-options">
            <div
              className={`sale-type-option ${formData.saleType === 'inStore' ? 'selected' : ''}`}
              onClick={() => handleSaleTypeChange('inStore')}
            >
              <span className="sale-type-icon">🏪</span>
              <span>Vente en magasin</span>
              {formData.saleType === 'inStore' && (
                <span className="checkmark">✓</span>
              )}
            </div>
            
            <div
              className={`sale-type-option ${formData.saleType === 'delivery' ? 'selected' : ''}`}
              onClick={() => handleSaleTypeChange('delivery')}
            >
              <span className="sale-type-icon">🚚</span>
              <span>Livraison à domicile</span>
              {formData.saleType === 'delivery' && (
                <span className="checkmark">✓</span>
              )}
            </div>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="shopName">Nom de l'entreprise *</label>
          <input
            type="text"
            id="shopName"
            name="shopName"
            value={formData.shopName}
            readOnly
            className="readonly-field"
          />
          <small>Dall Services Group - Votre partenaire de confiance</small>
        </div>
        
        <div className="form-group">
          <label htmlFor="articleName">Nom de l'article *</label>
          <input
            type="text"
            id="articleName"
            name="articleName"
            value={formData.articleName}
            onChange={handleChange}
            placeholder="Saisissez le nom de l'article vendu"
            required
          />
        </div>

        {hasPhoto && (
          <div className="photo-indicator">
            <span className="photo-badge">📷 Photo incluse</span>
          </div>
        )}
      </div>

      {/* Section Détails Article */}
      <div className="form-section">
        <h3>📦 Détails de la Vente</h3>
        
        <div className="form-group amount-input">
          <label htmlFor="amount">Montant article (FCFA) *</label>
          <input
            type="number"
            id="amount"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            step="100"
            min="0"
            placeholder="0"
            required
          />
        </div>
        
        {/* Frais de livraison seulement pour les livraisons */}
        {formData.saleType === 'delivery' && (
          <div className="form-group amount-input">
            <label htmlFor="deliveryFee">Frais de livraison (FCFA) *</label>
            <input
              type="number"
              id="deliveryFee"
              name="deliveryFee"
              value={formData.deliveryFee}
              onChange={handleChange}
              step="100"
              min="0"
              placeholder="0"
              required
            />
          </div>
        )}
      </div>

      {/* Section Paiement */}
      <div className="form-section">
        <h3>💳 Mode de Paiement</h3>
        
        <div className="payment-methods-selection">
          <label>Moyen de paiement *</label>
          <div className="payment-options">
            {paymentOptions.map(method => (
              <div
                key={method}
                className={`payment-option ${formData.paymentMethod === method ? 'selected' : ''}`}
                onClick={() => handlePaymentSelect(method)}
              >
                <span className="payment-icon">
                  {method === 'Espèces' ? '💵' : '📱'}
                </span>
                <span>{method}</span>
                {formData.paymentMethod === method && (
                  <span className="checkmark">✓</span>
                )}
              </div>
            ))}
          </div>
          <input
            type="hidden"
            name="paymentMethod"
            value={formData.paymentMethod}
            required
          />
        </div>
      </div>

      {/* Section Informations Client */}
      <div className="form-section">
        <h3>👤 Informations du Client</h3>
        <div className="form-group">
          <label htmlFor="recipientName">Nom du bénéficiaire *</label>
          <input
            type="text"
            id="recipientName"
            name="recipientName"
            value={formData.recipientName}
            onChange={handleChange}
            placeholder="Nom complet du client"
            required
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="clientPhone">Téléphone client</label>
          <input
            type="tel"
            id="clientPhone"
            name="clientPhone"
            value={formData.clientPhone || ''}
            onChange={handleChange}
            placeholder="+225 01 02 03 04 05"
          />
        </div>

        {/* Adresse seulement pour les livraisons */}
        {formData.saleType === 'delivery' && (
          <div className="form-group">
            <label htmlFor="clientAddress">Adresse de livraison *</label>
            <textarea
              id="clientAddress"
              name="clientAddress"
              value={formData.clientAddress || ''}
              onChange={handleChange}
              placeholder="Adresse complète de livraison"
              rows="3"
              required
            />
          </div>
        )}
      </div>

      {/* Calcul automatique du total */}
      <div className="form-section">
        <h3>🧮 Total à Payer</h3>
        <div className="total-calculation">
          <div className="calculation-row">
            <span>Montant article:</span>
            <span>{parseInt(formData.amount || 0).toLocaleString('fr-FR')} FCFA</span>
          </div>
          
          {formData.saleType === 'delivery' && (
            <div className="calculation-row">
              <span>Frais de livraison:</span>
              <span>{parseInt(formData.deliveryFee || 0).toLocaleString('fr-FR')} FCFA</span>
            </div>
          )}
          
          <div className="calculation-row total-row">
            <strong>TOTAL:</strong>
            <strong>{calculateTotalAmount().toLocaleString('fr-FR')} FCFA</strong>
          </div>
          
          <div className="calculation-note">
            <small>
              {formData.saleType === 'inStore' 
                ? 'Vente en magasin - Sans frais de livraison'
                : 'Livraison à domicile - Frais de livraison inclus'
              }
            </small>
          </div>
        </div>
      </div>

      {/* Actions du formulaire */}
      <div className="form-actions">
        <button type="button" onClick={onBack} className="btn-secondary">
          ← Retour
        </button>
        <button type="submit" className="btn-primary">
          Générer la Facture ✓
        </button>
      </div>

      <style jsx>{`
        .invoice-form {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .form-section {
          background: white;
          padding: 2rem;
          border-radius: 15px;
          box-shadow: 0 4px 20px rgba(106, 17, 203, 0.1);
          border: 2px solid #e9ecef;
        }

        .form-section h3 {
          color: #6a11cb;
          margin-bottom: 1.5rem;
          padding-bottom: 0.5rem;
          border-bottom: 2px solid #4cd964;
          font-size: 1.3rem;
        }

        .sale-type-selection {
          margin-bottom: 1.5rem;
        }

        .sale-type-options {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
          margin-top: 0.5rem;
        }

        .sale-type-option {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 1.5rem;
          border: 2px solid #e0e0e0;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.3s ease;
          text-align: center;
          position: relative;
        }

        .sale-type-option:hover {
          border-color: #6a11cb;
          transform: translateY(-2px);
        }

        .sale-type-option.selected {
          border-color: #6a11cb;
          background: linear-gradient(135deg, #6a11cb15, #2575fc15);
        }

        .sale-type-icon {
          font-size: 2rem;
          margin-bottom: 0.5rem;
        }

        .form-group {
          margin-bottom: 1.5rem;
        }

        .form-group label {
          display: block;
          font-weight: 600;
          margin-bottom: 0.5rem;
          color: #2c3e50;
        }

        .form-group input,
        .form-group select,
        .form-group textarea {
          width: 100%;
          padding: 1rem;
          border: 2px solid #e9ecef;
          border-radius: 8px;
          font-size: 1rem;
          transition: all 0.3s ease;
        }

        .form-group input:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: #6a11cb;
          box-shadow: 0 0 0 3px rgba(106, 17, 203, 0.1);
        }

        .readonly-field {
          background-color: #f8f9fa;
          color: #6c757d;
          cursor: not-allowed;
        }

        .form-group small {
          display: block;
          margin-top: 0.5rem;
          color: #6c757d;
          font-size: 0.85rem;
        }

        .photo-indicator {
          text-align: center;
          margin-top: 1rem;
        }

        .photo-badge {
          background: #4cd964;
          color: white;
          padding: 0.5rem 1rem;
          border-radius: 20px;
          font-size: 0.9rem;
          font-weight: 500;
        }

        .amount-input input {
          font-weight: bold;
          font-size: 1.1rem;
        }

        .payment-methods-selection {
          margin-top: 1rem;
        }

        .payment-options {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
          gap: 0.75rem;
          margin-top: 0.5rem;
        }

        .payment-option {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 1rem;
          border: 2px solid #e0e0e0;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
          position: relative;
        }

        .payment-option:hover {
          border-color: #6a11cb;
          transform: translateY(-2px);
        }

        .payment-option.selected {
          border-color: #6a11cb;
          background-color: rgba(106, 17, 203, 0.1);
        }

        .payment-icon {
          font-size: 1.5rem;
          margin-bottom: 0.5rem;
        }

        .checkmark {
          position: absolute;
          top: 10px;
          right: 10px;
          background: #4cd964;
          color: white;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.8rem;
        }

        .total-calculation {
          background: #f8f9fa;
          padding: 1.5rem;
          border-radius: 10px;
          border: 1px solid #e9ecef;
        }

        .calculation-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.75rem;
          padding-bottom: 0.5rem;
          border-bottom: 1px solid #dee2e6;
        }

        .calculation-row.total-row {
          border-bottom: none;
          border-top: 2px solid #6a11cb;
          padding-top: 0.75rem;
          font-size: 1.2rem;
          font-weight: bold;
          color: #6a11cb;
        }

        .calculation-note {
          margin-top: 1rem;
          padding-top: 0.5rem;
          border-top: 1px dashed #dee2e6;
          text-align: center;
        }

        .calculation-note small {
          color: #6c757d;
          font-style: italic;
        }

        .form-actions {
          display: flex;
          gap: 1rem;
          justify-content: center;
          margin-top: 2rem;
          padding-top: 1.5rem;
          border-top: 2px solid #e9ecef;
        }

        .btn-primary {
          background: linear-gradient(135deg, #6a11cb, #2575fc);
          color: white;
          border: none;
          padding: 1rem 2rem;
          border-radius: 8px;
          font-size: 1.1rem;
          font-weight: 600;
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
          padding: 1rem 2rem;
          border-radius: 8px;
          font-size: 1.1rem;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn-secondary:hover {
          background: #7f8c8d;
          transform: translateY(-2px);
        }

        @media (max-width: 768px) {
          .form-section {
            padding: 1.5rem;
          }

          .sale-type-options {
            grid-template-columns: 1fr;
          }

          .payment-options {
            grid-template-columns: repeat(2, 1fr);
          }

          .form-actions {
            flex-direction: column;
          }

          .btn-primary, .btn-secondary {
            width: 100%;
          }
        }
      `}</style>
    </form>
  );
};

export default InvoiceForm;