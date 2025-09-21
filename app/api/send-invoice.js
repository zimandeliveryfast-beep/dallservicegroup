export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { imageData, phone, message } = req.body;
    
    // Ici, vous intégreriez avec l'API WhatsApp Business
    // Pour l'instant, nous retournons un lien de partage
    const encodedMessage = encodeURIComponent(message);
    const whatsappLink = `https://wa.me/${phone}?text=${encodedMessage}`;
    
    res.status(200).json({ 
      success: true, 
      message: 'Facture prête à être partagée',
      whatsappLink 
    });
  } catch (error) {
    console.error('Erreur API:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Erreur lors du traitement' 
    });
  }
}