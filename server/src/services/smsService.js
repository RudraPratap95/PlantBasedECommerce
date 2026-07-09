const twilio = require('twilio');

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

// Initialize Twilio client safely
let client;
if (accountSid && authToken && twilioPhoneNumber) {
  try {
    client = twilio(accountSid, authToken);
  } catch (error) {
    console.error('Failed to initialize Twilio client:', error.message);
  }
}

/**
 * Send SMS notification
 * @param {string} to - Recipient phone number (with country code, e.g., +919876543210)
 * @param {string} message - Message body
 */
const sendSMS = async (to, message) => {
  try {
    // Validate environment variables and client
    if (!client || !accountSid || !authToken || !twilioPhoneNumber) {
      console.log('Twilio credentials not configured - skipping SMS');
      return { success: false, error: 'SMS service not configured' };
    }

    // Ensure phone number has country code
    const formattedPhone = to.startsWith('+') ? to : `+91${to}`;

    const result = await client.messages.create({
      body: message,
      from: twilioPhoneNumber,
      to: formattedPhone
    });

    console.log(`SMS sent successfully to ${formattedPhone}: ${result.sid}`);
    return { success: true, sid: result.sid };
  } catch (error) {
    console.error('Failed to send SMS:', error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Send order confirmation SMS
 */
const sendOrderConfirmation = async (phone, orderId, totalAmount) => {
  const orderIdStr = String(orderId);
  const message = `Your order #${orderIdStr.slice(-6)} has been confirmed! Total: ₹${totalAmount}. Thank you for shopping with us!`;
  return await sendSMS(phone, message);
};

/**
 * Send order status update SMS
 */
const sendOrderStatusUpdate = async (phone, orderId, status) => {
  const orderIdStr = String(orderId);
  const statusMessages = {
    processing: `Your order #${orderIdStr.slice(-6)} is now being processed.`,
    shipped: `Great news! Your order #${orderIdStr.slice(-6)} has been shipped and is on its way!`,
    delivered: `Your order #${orderIdStr.slice(-6)} has been delivered. Enjoy your purchase!`,
    cancelled: `Your order #${orderIdStr.slice(-6)} has been cancelled. If you have questions, please contact support.`
  };

  const message = statusMessages[status] || `Your order #${orderIdStr.slice(-6)} status: ${status}`;
  return await sendSMS(phone, message);
};

module.exports = {
  sendSMS,
  sendOrderConfirmation,
  sendOrderStatusUpdate
};
