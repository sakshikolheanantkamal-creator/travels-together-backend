require('dotenv').config();
const nodemailer = require('nodemailer');

console.log('Nodemailer loaded:', typeof nodemailer);
console.log('createTransporter:', typeof nodemailer.createTransporter);

async function sendTestEmail() {
  console.log('\n🔧 Creating email transporter...');
  console.log('   SMTP Host:', process.env.SMTP_HOST);
  console.log('   SMTP Port:', process.env.SMTP_PORT);
  console.log('   SMTP User:', process.env.SMTP_USER);
  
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

  console.log('\n📧 Sending test "Thank You" email...');
  
  const userMailOptions = {
    from: `"The Travellers Together" <${process.env.SMTP_USER}>`,
    to: 'kolhesak2552@gmail.com', // Your test email
    subject: 'Thank You for Contacting The Travellers Together!',
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
        <!-- Header -->
        <div style="background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); padding: 40px 30px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;">
            Thank You for Reaching Out!
          </h1>
          <p style="color: #e0e7ff; margin: 10px 0 0 0; font-size: 16px;">
            We've received your message
          </p>
        </div>
        
        <!-- Body -->
        <div style="padding: 40px 30px; background: #ffffff;">
          <p style="color: #1f2937; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
            Hi <strong>Sakshi Kolhe</strong>,
          </p>
          
          <p style="color: #1f2937; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
            Thank you for contacting <strong>The Travellers Together</strong>! We truly appreciate you taking the time to reach out to us.
          </p>
          
          <p style="color: #1f2937; font-size: 16px; line-height: 1.6; margin: 0 0 30px 0;">
            Our team has received your message and will review it carefully. We aim to respond to all inquiries within <strong>24 hours</strong> during business days.
          </p>
          
          <!-- Message Summary Box -->
          <div style="background: #f9fafb; border-left: 4px solid #2563eb; padding: 20px; border-radius: 6px; margin: 0 0 30px 0;">
            <p style="color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 10px 0; font-weight: 600;">
              Your Message Summary
            </p>
            <p style="color: #374151; font-size: 14px; margin: 0 0 8px 0;">
              <strong>Subject:</strong> visiting
            </p>
            <p style="color: #374151; font-size: 14px; margin: 0 0 12px 0;">
              <strong>Message:</strong>
            </p>
            <p style="color: #4b5563; font-size: 14px; line-height: 1.5; margin: 0; font-style: italic; white-space: pre-wrap;">
              "dfvdf"
            </p>
          </div>
          
          <!-- What's Next -->
          <div style="background: #eff6ff; padding: 20px; border-radius: 6px; margin: 0 0 30px 0;">
            <p style="color: #1e40af; font-size: 14px; font-weight: 600; margin: 0 0 10px 0;">
              📌 What happens next?
            </p>
            <ul style="color: #1e40af; font-size: 14px; line-height: 1.8; margin: 0; padding-left: 20px;">
              <li>Our team will review your inquiry</li>
              <li>We'll respond within 24 hours</li>
              <li>You'll receive a personalized reply to this email</li>
            </ul>
          </div>
          
          <p style="color: #1f2937; font-size: 16px; line-height: 1.6; margin: 0 0 10px 0;">
            In the meantime, feel free to explore our website for travel guides, itineraries, and inspiring destinations!
          </p>
          
          <p style="color: #1f2937; font-size: 16px; line-height: 1.6; margin: 0;">
            Warm regards,<br>
            <strong style="color: #2563eb;">The Travellers Together Team</strong>
          </p>
        </div>
        
        <!-- Footer -->
        <div style="background: #f9fafb; padding: 30px; text-align: center; border-radius: 0 0 8px 8px; border-top: 1px solid #e5e7eb;">
          <p style="color: #6b7280; font-size: 12px; margin: 0 0 10px 0;">
            This is an automated confirmation email. Please do not reply to this message.
          </p>
          <p style="color: #9ca3af; font-size: 11px; margin: 0;">
            © ${new Date().getFullYear()} The Travellers Together. All rights reserved.
          </p>
        </div>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(userMailOptions);
    console.log('\n✅ Email sent successfully!');
    console.log('   Message ID:', info.messageId);
    console.log('   Response:', info.response);
    console.log('\n📬 Check your inbox: kolhesak2552@gmail.com');
    console.log('   (Also check spam folder if not in inbox)');
  } catch (error) {
    console.error('\n❌ Error sending email:', error.message);
    console.error('   Full error:', error);
  }
}

sendTestEmail();
