const nodemailer = require('nodemailer');
const Newsletter = require('../models/Newsletter');

// Send welcome email to new subscriber AND notification to admin
const sendWelcomeEmail = async (email) => {
  try {
    console.log('📧 Creating email transporter for newsletter...');
    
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

    console.log('📤 Sending welcome email to subscriber:', email);

    // Welcome email to subscriber
    const userMailOptions = {
      from: `"The Travellers Together" <${process.env.SMTP_USER}>`,
      to: email,
      subject: '🎉 Welcome to The Travellers Together Newsletter!',
      html: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
          <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 40px 30px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="color: #ffffff; margin: 0; font-size: 32px; font-weight: 700; letter-spacing: -0.5px;">
              🎉 Welcome Aboard!
            </h1>
            <p style="color: #fef3c7; margin: 10px 0 0 0; font-size: 16px;">
              You're now part of The Travellers Together community
            </p>
          </div>
          
          <div style="padding: 40px 30px; background: #ffffff;">
            <p style="color: #1f2937; font-size: 18px; line-height: 1.6; margin: 0 0 20px 0; font-weight: 600;">
              Thank you for subscribing! 🌍
            </p>
            
            <p style="color: #1f2937; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              We're thrilled to have you join our community of passionate travelers! Get ready to receive:
            </p>
            
            <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; border-radius: 6px; margin: 0 0 30px 0;">
              <ul style="color: #92400e; font-size: 15px; line-height: 1.8; margin: 0; padding-left: 20px;">
                <li><strong>Exclusive Travel Guides</strong> - Insider tips and hidden gems</li>
                <li><strong>Destination Inspiration</strong> - Discover your next adventure</li>
                <li><strong>Travel Tips & Tricks</strong> - Expert advice for smarter travel</li>
                <li><strong>Special Offers</strong> - Exclusive discounts and deals</li>
                <li><strong>Itinerary Ideas</strong> - Perfectly planned trips</li>
              </ul>
            </div>
            
            <div style="background: #eff6ff; padding: 20px; border-radius: 6px; margin: 0 0 30px 0; text-align: center;">
              <p style="color: #1e40af; font-size: 14px; font-weight: 600; margin: 0 0 15px 0;">
                🌟 Start Exploring Now!
              </p>
              <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/travel-guides" 
                 style="display: inline-block; background: #2563eb; color: #ffffff; padding: 12px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px; box-shadow: 0 4px 6px rgba(37, 99, 235, 0.2);">
                Browse Travel Guides
              </a>
            </div>
            
            <p style="color: #1f2937; font-size: 16px; line-height: 1.6; margin: 0 0 10px 0;">
              We'll be sending you our best content, travel inspiration, and exclusive offers straight to your inbox.
            </p>
            
            <p style="color: #1f2937; font-size: 16px; line-height: 1.6; margin: 0;">
              Happy travels! ✈️<br>
              <strong style="color: #f59e0b;">The Travellers Together Team</strong>
            </p>
          </div>
          
          <div style="background: #f9fafb; padding: 30px; text-align: center; border-radius: 0 0 8px 8px; border-top: 1px solid #e5e7eb;">
            <p style="color: #6b7280; font-size: 12px; margin: 0 0 10px 0;">
              You're receiving this email because you subscribed to The Travellers Together newsletter.
            </p>
            <p style="color: #9ca3af; font-size: 11px; margin: 0;">
              © ${new Date().getFullYear()} The Travellers Together. All rights reserved.
            </p>
          </div>
        </div>
      `,
    };

    // Admin notification email
    const adminMailOptions = {
      from: `"Newsletter Subscription" <${process.env.SMTP_USER}>`,
      to: process.env.ADMIN_EMAIL || process.env.SMTP_USER,
      subject: '🔔 New Newsletter Subscription',
      html: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 650px; margin: 0 auto; background: #ffffff;">
          <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 700;">
              🔔 New Newsletter Subscriber
            </h1>
            <p style="color: #fef3c7; margin: 8px 0 0 0; font-size: 14px;">
              ${new Date().toLocaleString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
          
          <div style="padding: 30px; background: #ffffff;">
            <div style="background: #fef3c7; border: 2px solid #fcd34d; padding: 20px; border-radius: 8px; margin: 0 0 25px 0;">
              <h2 style="color: #92400e; margin: 0 0 15px 0; font-size: 18px; font-weight: 600;">
                📧 Subscriber Information
              </h2>
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; color: #92400e; font-weight: 600; width: 100px;">Email:</td>
                  <td style="padding: 8px 0;">
                    <a href="mailto:${email}" style="color: #2563eb; text-decoration: none; font-weight: 600; font-size: 16px;">
                      ${email}
                    </a>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #92400e; font-weight: 600;">Status:</td>
                  <td style="padding: 8px 0;">
                    <span style="background: #10b981; color: white; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 700; text-transform: uppercase;">
                      Active
                    </span>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #92400e; font-weight: 600;">Source:</td>
                  <td style="padding: 8px 0; color: #1f2937; font-weight: 600;">Website Newsletter Form</td>
                </tr>
              </table>
            </div>
            
            <div style="background: #eff6ff; border-left: 4px solid #2563eb; padding: 20px; border-radius: 6px; margin: 0 0 25px 0;">
              <h3 style="color: #1e40af; margin: 0 0 12px 0; font-size: 16px; font-weight: 600;">
                ✅ Actions Taken
              </h3>
              <ul style="color: #1e40af; font-size: 14px; line-height: 1.8; margin: 0; padding-left: 20px;">
                <li>Subscriber added to newsletter database</li>
                <li>Welcome email sent to subscriber</li>
                <li>Subscriber can now receive newsletters</li>
              </ul>
            </div>
            
            <div style="background: #f0fdf4; border-left: 4px solid #10b981; padding: 20px; border-radius: 6px; margin: 0 0 25px 0;">
              <h3 style="color: #065f46; margin: 0 0 12px 0; font-size: 16px; font-weight: 600;">
                📊 Newsletter Stats
              </h3>
              <p style="color: #065f46; font-size: 14px; margin: 0;">
                You can view all newsletter subscribers in your admin dashboard under the Newsletter section.
              </p>
            </div>
            
            <div style="text-align: center; margin: 30px 0 0 0;">
              <a href="http://localhost:5174/dashboard" 
                 style="display: inline-block; background: #2563eb; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px; box-shadow: 0 4px 6px rgba(37, 99, 235, 0.2);">
                📊 View Dashboard
              </a>
            </div>
          </div>
          
          <div style="background: #f9fafb; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; border-top: 1px solid #e5e7eb;">
            <p style="color: #6b7280; font-size: 12px; margin: 0;">
              This notification was sent from your website's newsletter subscription form
            </p>
          </div>
        </div>
      `,
    };

    // Send both emails
    await transporter.sendMail(userMailOptions);
    console.log('✅ Welcome email sent to subscriber');
    
    await transporter.sendMail(adminMailOptions);
    console.log('✅ Admin notification email sent');
    
    return true;
  } catch (error) {
    console.error('❌ Error sending welcome email:', error.message);
    return false;
  }
};

const subscribe = async (req, res, next) => {
  try {
    const { email } = req.body;
    
    console.log('📝 Newsletter subscription request');
    console.log('   Email:', email);
    
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    if (!email.includes('@')) {
      return res.status(400).json({ message: 'Invalid email address' });
    }

    const [subscriber, created] = await Newsletter.findOrCreate({
      where: { email },
      defaults: { email }
    });

    if (!created) {
      return res.status(400).json({ message: 'Already subscribed' });
    }

    console.log('✅ Newsletter subscription saved to database');

    // Send response immediately
    res.status(201).json({ message: 'Subscribed successfully' });

    // Send welcome email after response (non-blocking)
    console.log('📧 Starting welcome email process...');
    sendWelcomeEmail(email)
      .then(() => {
        console.log('✅ Welcome email sent successfully');
      })
      .catch((err) => {
        console.error('❌ Welcome email error:', err.message);
      });

  } catch (error) {
    console.error('❌ Newsletter subscription error:', error);
    next(error);
  }
};

// Get all newsletter subscribers (admin only)
const getSubscribers = async (req, res) => {
  try {
    const subscribers = await Newsletter.findAll({
      order: [['createdAt', 'DESC']]
    });
    res.json(subscribers);
  } catch (error) {
    console.error('❌ Error fetching subscribers:', error);
    res.status(500).json({ message: 'Failed to fetch subscribers' });
  }
};

// Delete subscriber (admin only)
const deleteSubscriber = async (req, res) => {
  try {
    const { id } = req.params;
    
    const subscriber = await Newsletter.findByPk(id);
    
    if (!subscriber) {
      return res.status(404).json({ message: 'Subscriber not found' });
    }
    
    await subscriber.destroy();
    res.json({ message: 'Subscriber deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting subscriber:', error);
    res.status(500).json({ message: 'Failed to delete subscriber' });
  }
};

module.exports = {
  subscribe,
  getSubscribers,
  deleteSubscriber
};
