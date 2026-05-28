require('dotenv').config();
const emailService = require('./services/emailService');

async function testOTPEmail() {
  console.log('🧪 Testing OTP Email...\n');
  
  console.log('📧 Email Configuration:');
  console.log('   EMAIL_USER:', process.env.EMAIL_USER ? '✅ Set' : '❌ Not set');
  console.log('   EMAIL_PASS:', process.env.EMAIL_PASS ? '✅ Set' : '❌ Not set');
  console.log('   ADMIN_EMAIL:', process.env.ADMIN_EMAIL || 'Not set');
  console.log('');

  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.error('❌ Email credentials not configured!');
    process.exit(1);
  }

  const testEmail = process.env.ADMIN_EMAIL || 'test@example.com';
  const testOTP = '123456';
  const testGuide = 'Test Travel Guide';

  try {
    console.log(`📤 Sending test OTP email to: ${testEmail}`);
    console.log(`   OTP Code: ${testOTP}`);
    console.log(`   Guide: ${testGuide}\n`);

    await emailService.sendOTPEmail(testEmail, testOTP, testGuide);
    
    console.log('✅ Email sent successfully!');
    console.log('📬 Check your inbox at:', testEmail);
    process.exit(0);
  } catch (error) {
    console.error('❌ Email sending failed:');
    console.error('   Error:', error.message);
    process.exit(1);
  }
}

testOTPEmail();
