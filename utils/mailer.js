const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.CONTACTEMAIL,
    pass: process.env.EMAILPASSWORD
  }
});

exports.sendResetEmail = async (to, resetLink) => {
  const message = {
    from: process.env.CONTACTEMAIL,
    to,
    subject: "Reset Password",
    text: `To reset your password, click the link below:\n\n${resetLink}\n\nThis link expires in one hour.`
  };

  await transporter.sendMail(message);
};