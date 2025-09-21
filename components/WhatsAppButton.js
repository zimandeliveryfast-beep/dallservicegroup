'use client';

import { useState, useRef } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const WhatsAppButton = ({ invoiceData, invoiceRef }) => {
  const [isSending, setIsSending] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [showPhoneInput, setShowPhoneInput] = useState(false);

  const validatePhoneNumber = (phone) => {
    const phoneRegex = /^\+[1-9]\d{1,14}$/;
    return phoneRegex.test(phone);
  };

  const formatPhoneNumber = (phone) => {
    return phone.replace(/[^\d+]/g, '');
  };

  const downloadPDF = async () => {
    if (!invoiceRef.current) return;

    try {
      setIsSending(true);
      const canvas = await html2canvas(invoiceRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgData = canvas.toDataURL('image/png');
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 0;

      pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, imgHeight * ratio);
      
      pdf.save(`facture-dall-services-${new Date().toISOString().split('T')[0]}.pdf`);
      alert('✅ Facture téléchargée en PDF!');

    } catch (error) {
      console.error('Erreur PDF:', error);
      alert('❌ Erreur lors du téléchargement PDF');
    } finally {
      setIsSending(false);
    }
  };

  const downloadImage = async () => {
    try {
      setIsSending(true);
      const canvas = await html2canvas(invoiceRef.current, {
        scale: 2,
        logging: false,
        useCORS: true,
        backgroundColor: '#ffffff'
      });
      
      const link = document.createElement('a');
      link.download = `facture-${invoiceData.recipientName || 'client'}.png`;
      link.href = canvas.toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      alert('✅ Facture téléchargée en image!');
    } catch (error) {
      console.error('Erreur téléchargement:', error);
      alert('❌ Erreur lors du téléchargement');
    } finally {
      setIsSending(false);
    }
  };

  const sendViaWhatsApp = async () => {
    const cleanedPhone = formatPhoneNumber(phoneNumber);
    
    if (!validatePhoneNumber(cleanedPhone)) {
      alert('Veuillez entrer un numéro valide avec l\'indicatif pays (ex: +2250102030405)');
      return;
    }

    setIsSending(true);
    
    try {
      const canvas = await html2canvas(invoiceRef.current, {
        scale: 2,
        logging: false,
        useCORS: true,
        backgroundColor: '#ffffff'
      });
      
      canvas.toBlob(async (blob) => {
        try {
          // Message corrigé pour Dall Services Group
          let message = `📋 *FACTURE Dall Services Group* 📋\n\n`;
          message += `🏪 *Entreprise:* ${invoiceData.shopName || 'Dall Services Group'}\n`;
          message += `📦 *Article:* ${invoiceData.articleName || 'Non spécifié'}\n`;
          
          message += `👤 *Client:* ${invoiceData.recipientName || 'Non spécifié'}\n`;
          if (invoiceData.clientPhone) {
            message += `📞 *Téléphone:* ${invoiceData.clientPhone}\n`;
          }
          if (invoiceData.clientAddress) {
            message += `📍 *Adresse:* ${invoiceData.clientAddress}\n`;
          }

          // Calculer le total
          const amount = parseInt(invoiceData.amount || 0);
          const deliveryFee = parseInt(invoiceData.deliveryFee || 0);
          const totalAmount = amount + deliveryFee;

          message += `\n💵 *DÉTAIL DU MONTANT:*\n`;
          message += `   - Article: ${amount.toLocaleString('fr-FR')} FCFA\n`;
          if (deliveryFee > 0) {
            message += `   - Livraison: ${deliveryFee.toLocaleString('fr-FR')} FCFA\n`;
          }
          message += `   *TOTAL: ${totalAmount.toLocaleString('fr-FR')} FCFA*\n\n`;
          
          message += `💳 *Paiement:* ${invoiceData.paymentMethod || 'Non spécifié'}\n`;
          message += `📅 *Date:* ${new Date().toLocaleDateString('fr-FR')}\n`;
          message += `⏰ *Heure:* ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}\n\n`;
          message += `_Merci pour votre confiance!_ ❤️\n`;
          message += `_Dall Services Group - Votre partenaire de confiance_`;

          const encodedMessage = encodeURIComponent(message);
          const whatsappUrl = `https://wa.me/${cleanedPhone.replace('+', '')}?text=${encodedMessage}`;
          
          window.open(whatsappUrl, '_blank');
          
          // Télécharger automatiquement l'image
          const downloadLink = document.createElement('a');
          downloadLink.download = `facture-${invoiceData.recipientName || 'client'}.png`;
          downloadLink.href = canvas.toDataURL('image/png');
          document.body.appendChild(downloadLink);
          downloadLink.click();
          document.body.removeChild(downloadLink);
          
          alert('✅ WhatsApp ouvert! Ajoutez la photo de la facture dans la conversation.');
          
        } catch (error) {
          console.error('Erreur:', error);
          alert('❌ Erreur lors de la préparation du message');
        } finally {
          setIsSending(false);
          setShowPhoneInput(false);
          setPhoneNumber('');
        }
      }, 'image/png');
      
    } catch (error) {
      console.error('Erreur capture:', error);
      alert('❌ Erreur lors de la capture de la facture');
      setIsSending(false);
    }
  };

  return (
    <div className="whatsapp-send-container">
      {!showPhoneInput ? (
        <div className="send-options">
          <button 
            onClick={() => setShowPhoneInput(true)}
            className="whatsapp-button"
            disabled={isSending}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.150-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.130-.606.134-.133.298-.347.446-.520.149-.174.198-.298.298-.497.099-.198.050-.371-.025-.520-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.500-.669-.510-.173-.008-.371-.010-.570-.010-.198 0-.520.074-.792.372-.272.297-1.040 1.016-1.040 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.200 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.360.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.570-.347m-5.421 7.403h-.004a9.870 9.870 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.860 9.860 0 0 1-1.510-5.260c.001-5.450 4.436-9.884 9.888-9.884 2.640 0 5.122 1.030 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.450-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.050 0C5.495 0 .160 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893A11.821 11.821 0 0 0 20.465 3.488" fill="currentColor"/>
            </svg>
            {isSending ? 'Traitement...' : 'Envoyer via WhatsApp'}
          </button>
          
          <button 
            onClick={downloadPDF}
            className="download-pdf-btn"
            disabled={isSending}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <path d="M14 2v6h6"/>
              <path d="M16 13H8"/>
              <path d="M16 17H8"/>
              <path d="M10 9H8"/>
            </svg>
            {isSending ? 'Génération...' : 'Télécharger PDF'}
          </button>

          <button 
            onClick={downloadImage}
            className="download-button"
            disabled={isSending}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 16L12 4M12 16L8 12M12 16L16 12"/>
              <path d="M4 20H20"/>
            </svg>
            {isSending ? 'Téléchargement...' : 'Télécharger Image'}
          </button>
        </div>
      ) : (
        <div className="phone-input-modal">
          <div className="phone-input-content">
            <h3>📤 Envoyer la facture au client</h3>
            
            <div className="phone-input-group">
              <label htmlFor="phone">Numéro WhatsApp du client:</label>
              <input
                type="tel"
                id="phone"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+2250102030405"
                required
                disabled={isSending}
                className="phone-input"
              />
              <small className="phone-format">Format: +2250102030405 (indicatif + 10 chiffres)</small>
            </div>

            <div className="modal-info">
              <div className="info-tip">
                <strong>💡 Comment ça marche:</strong>
                <ol>
                  <li>WhatsApp s'ouvrira avec le message pré-rempli</li>
                  <li>La facture sera téléchargée automatiquement</li>
                  <li>Ajoutez la photo de la facture dans la conversation WhatsApp</li>
                  <li>Envoyez le message</li>
                </ol>
              </div>
            </div>

            <div className="modal-buttons">
              <button 
                onClick={() => {
                  setShowPhoneInput(false);
                  setPhoneNumber('');
                }}
                className="btn-secondary"
                disabled={isSending}
              >
                Annuler
              </button>
              <button 
                onClick={sendViaWhatsApp} 
                disabled={isSending || !phoneNumber}
                className="whatsapp-button"
              >
                {isSending ? (
                  <>
                    <span className="spinner"></span>
                    Ouverture...
                  </>
                ) : (
                  'Ouvrir WhatsApp'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WhatsAppButton;