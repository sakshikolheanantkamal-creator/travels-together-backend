require('dotenv').config();
const nodemailer = require('nodemailer');

async function testEmailDebug() {
  console.log('\n=== EMAIL DEBUG TEST ===\n');
  
  console.log('1. Environment Variables:');
  console.log('   SMTP_HOST:', process.env.SMTP_HOST);
  console.log('   SMTP_PORT:', process.env.SMTP_PORT);
  console.log('   SMTP_USER:', process.env.SMTP_USER);
  console.log('   SMTP_PASS:', process.env.SMTP_PASS ? '***configured***' : 'NOT SET');
  console.log('   ADMIN_EMAIL:', process.env.ADMIN_EMAIL);
  
  console.log('\n2. Creating transporter...');
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    tls: {
      rejectUnauthorized: false
    }
  });
  console.log('   ✅ Transporter created');
  
  console.log('\n3. Verifying SMTP connection...');
  try {
    await transporter.verify();
    console.log('   ✅ SMTP connection verified');
  } catch (error) {
    console.log('   ❌ SMTP verification failed:', error.message);
    return;
  }
  
  console.log('\n4. Sending test email...');
  const mailOptions = {
    from: `"The Travellers Together" <${process.env.SMTP_USER}>`,
    to: 'sakshikolhe.anantkamal@gmail.com',
    subject: 'DEBUG TEST - Email System',
    text: 'This is a debug test email. If you receive this, the email system is working!',
    html: '<h1>DEBUG TEST</h1><p>This is a debug test email. If you receive this, the email system is working!</p>'
  };
  
  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('   ✅ Email sent successfully!');
    console.log('   Message ID:', info.messageId);
    console.log('   Response:', info.response);
    console.log('\n📬 Check inbox: sakshikolhe.anantkamal@gmail.com');
  } catch (error) {
    console.log('   ❌ Email sending failed!');
    console.log('   Error:', error.message);
    console.log('   Full error:', error);
  }
  
  console.log('\n=== TEST COMPLETE ===\n');
}

testEmailDebug();
