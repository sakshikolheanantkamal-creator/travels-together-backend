const nodemailer = require('nodemailer');

// Create transporter once
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const sendOTPEmail = async (toEmail, otpCode, guideName) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: `"The Travellers Together" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: `Your Verification Code for ${guideName}`,
    html: `
      <div style="font-family: 'Poppins', sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #b07d2a; text-align: center;">The Travellers Together</h2>
        <p>Hello,</p>
        <p>You requested to download the <strong>${guideName}</strong>. Please use the verification code below to complete your download:</p>
        <div style="background: #fdf3e0; padding: 20px; text-align: center; border-radius: 10px; margin: 20px 0;">
          <h1 style="font-size: 32px; letter-spacing: 5px; margin: 0; color: #1a1207;">${otpCode}</h1>
        </div>
        <p style="color: #7a6a55; font-size: 12px;">If you did not request this code, please ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="text-align: center; color: #b07d2a; font-weight: bold;">Happy Travels!</p>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: %s', info.messageId);
    return info;
  } catch (error) {
    console.error('Nodemailer Error:', error);
    throw error;
  }
};

module.exports = {
  sendOTPEmail,
};
