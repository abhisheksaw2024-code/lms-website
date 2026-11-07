/**
 * Central contact and communication configuration for Grofinity LMS.
 * Edit values here to update across the entire client application.
 */
export const CONTACT_CONFIG = {
  WHATSAPP: {
    // International format without + or spaces (e.g., 916205679891)
    PHONE_NUMBER: '916205679891',
    DEFAULT_MESSAGE: 'Hi, I need help with Grofinity courses.',
    DISPLAY_PHONE: '+91 62056 79891',
    TOOLTIP: 'Need help? Chat with us'
  },
  SUPPORT_EMAIL: 'support@grofinity.com',
  COMPANY_NAME: 'GrowFinity Resource',
  COMPANY_LEGAL_NAME: 'GrowFinity Resource Private Limited',
  COMPANY_LOCATION: 'India'
};

/**
 * Helper to construct a WhatsApp click-to-chat URL with a pre-filled message.
 *
 * @param {string} [phone] - WhatsApp phone number with country code
 * @param {string} [message] - Pre-filled message string
 * @returns {string} Click-to-chat URL
 */
export const getWhatsAppUrl = (
  phone = CONTACT_CONFIG.WHATSAPP.PHONE_NUMBER,
  message = CONTACT_CONFIG.WHATSAPP.DEFAULT_MESSAGE
) => {
  const cleanPhone = String(phone).replace(/[^0-9]/g, '');
  const encodedMsg = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encodedMsg}`;
};

