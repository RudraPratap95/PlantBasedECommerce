const sgMail = require('@sendgrid/mail');
const dotenv = require('dotenv');

dotenv.config();

if (process.env.SENDGRID_API_KEY) {
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);
} else {
    console.warn("SENDGRID_API_KEY is missing in .env file");
}

const sendEmail = async (to, subject, html) => {
    const msg = {
        to, // Change to your recipient
        from: process.env.EMAIL_FROM || 'noreply@nursery.com', // Change to your verified sender
        subject,
        html,
    };

    try {
        await sgMail.send(msg);
        console.log(`Email sent to ${to}`);
        return true;
    } catch (error) {
        console.error('Error sending email:', error);
        if (error.response) {
            console.error(error.response.body);
        }
        return false;
    }
};

module.exports = { sendEmail };
