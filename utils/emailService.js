// mailer.js
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail', // or use Outlook, SendGrid, etc.
  auth: {
    user: process.env.CONTACTEMAIL,
    pass: process.env.EMAILPASSWORD
  }
});

async function sendEmail(to, subject, htmlContent, cc = null) {
  const mailOptions = {
    from: `"MOE - Milenge DEBS" <${process.env.CONTACTEMAIL}>`,
    to,
    subject,
    html: htmlContent,
    cc,
  };

  return transporter.sendMail(mailOptions);
}
  
module.exports = { sendEmail };
