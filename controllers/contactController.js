const nodemailer = require('nodemailer');
const Contact = require('../models/Contact');

// Send email notification - USING WORKING LOGIC
const sendEmailNotification = async (contactData) => {
  try {
    console.log('📧 Creating email transporter...');
    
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

    console.log('📤 Sending emails...');

    // Admin notification email
    const adminMailOptions = {
      from: `"Contact Form - ${contactData.name}" <${process.env.SMTP_USER}>`,
      to: process.env.ADMIN_EMAIL || process.env.SMTP_USER,
      replyTo: contactData.email,
      subject: `🔔 New Contact: ${contactData.subject}`,
      html: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 650px; margin: 0 auto; background: #ffffff;">
          <div style="background: linear-gradient(135deg, #059669 0%, #047857 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 700;">
              🔔 New Contact Form Submission
            </h1>
            <p style="color: #d1fae5; margin: 8px 0 0 0; font-size: 14px;">
              ${new Date(contactData.createdAt).toLocaleString('en-US', { 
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
            <div style="background: #f0fdf4; border: 2px solid #86efac; padding: 20px; border-radius: 8px; margin: 0 0 25px 0;">
              <h2 style="color: #047857; margin: 0 0 15px 0; font-size: 18px; font-weight: 600;">
                👤 Contact Information
              </h2>
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; color: #065f46; font-weight: 600; width: 100px;">Name:</td>
                  <td style="padding: 8px 0; color: #1f2937; font-size: 16px; font-weight: 700;">${contactData.name}</td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #065f46; font-weight: 600;">Email:</td>
                  <td style="padding: 8px 0;">
                    <a href="mailto:${contactData.email}" style="color: #2563eb; text-decoration: none; font-weight: 600;">
                      ${contactData.email}
                    </a>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; color: #065f46; font-weight: 600;">Subject:</td>
                  <td style="padding: 8px 0; color: #1f2937; font-weight: 600;">${contactData.subject}</td>
                </tr>
              </table>
            </div>
            
            <div style="background: #eff6ff; border-left: 4px solid #2563eb; padding: 20px; border-radius: 6px; margin: 0 0 25px 0;">
              <h3 style="color: #1e40af; margin: 0 0 12px 0; font-size: 16px; font-weight: 600;">
                💬 Message Content
              </h3>
              <p style="color: #1f2937; font-size: 15px; line-height: 1.6; margin: 0; white-space: pre-wrap;">
                ${contactData.message}
              </p>
            </div>
            
            <div style="text-align: center; margin: 30px 0 0 0;">
              <a href="mailto:${contactData.email}?subject=Re: ${encodeURIComponent(contactData.subject)}" 
                 style="display: inline-block; background: #2563eb; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px; box-shadow: 0 4px 6px rgba(37, 99, 235, 0.2);">
                📧 Reply to ${contactData.name}
              </a>
            </div>
          </div>
          
          <div style="background: #f9fafb; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; border-top: 1px solid #e5e7eb;">
            <p style="color: #6b7280; font-size: 12px; margin: 0;">
              This notification was sent from your website's contact form
            </p>
          </div>
        </div>
      `,
    };

    // User confirmation email
    const userMailOptions = {
      from: `"The Travellers Together" <${process.env.SMTP_USER}>`,
      to: contactData.email,
      subject: 'Thank You for Contacting The Travellers Together!',
      html: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
          <div style="background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); padding: 40px 30px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;">
              Thank You for Reaching Out!
            </h1>
            <p style="color: #e0e7ff; margin: 10px 0 0 0; font-size: 16px;">
              We've received your message
            </p>
          </div>
          
          <div style="padding: 40px 30px; background: #ffffff;">
            <p style="color: #1f2937; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              Hi <strong>${contactData.name}</strong>,
            </p>
            
            <p style="color: #1f2937; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              Thank you for contacting <strong>The Travellers Together</strong>! We truly appreciate you taking the time to reach out to us.
            </p>
            
            <p style="color: #1f2937; font-size: 16px; line-height: 1.6; margin: 0 0 30px 0;">
              Our team has received your message and will review it carefully. We aim to respond to all inquiries within <strong>24 hours</strong> during business days.
            </p>
            
            <div style="background: #f9fafb; border-left: 4px solid #2563eb; padding: 20px; border-radius: 6px; margin: 0 0 30px 0;">
              <p style="color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 10px 0; font-weight: 600;">
                Your Message Summary
              </p>
              <p style="color: #374151; font-size: 14px; margin: 0 0 8px 0;">
                <strong>Subject:</strong> ${contactData.subject}
              </p>
              <p style="color: #374151; font-size: 14px; margin: 0 0 12px 0;">
                <strong>Message:</strong>
              </p>
              <p style="color: #4b5563; font-size: 14px; line-height: 1.5; margin: 0; font-style: italic; white-space: pre-wrap;">
                "${contactData.message}"
              </p>
            </div>
            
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

    // Send both emails
    await transporter.sendMail(adminMailOptions);
    console.log('✅ Admin email sent');
    
    await transporter.sendMail(userMailOptions);
    console.log('✅ User confirmation email sent to:', contactData.email);
    
    return true;
  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    return false;
  }
};

// Submit contact form
const submitContact = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    console.log('📝 New contact form submission');
    console.log('   Name:', name);
    console.log('   Email:', email);

    // Validation
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email, and message are required' });
    }

    if (!email.includes('@')) {
      return res.status(400).json({ message: 'Invalid email address' });
    }

    // Create new contact in database
    const newContact = await Contact.create({
      name,
      email,
      subject: subject || 'No subject',
      message,
      status: 'unread'
    });

    console.log('✅ Contact saved to database');

    // Send response immediately
    res.status(200).json({ 
      message: 'Message sent successfully',
      contact: newContact
    });

    // Send emails after response (non-blocking)
    console.log('📧 Starting email process...');
    sendEmailNotification(newContact)
      .then(() => {
        console.log('✅ Emails sent successfully');
      })
      .catch((err) => {
        console.error('❌ Email error:', err.message);
      });

  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ message: 'Failed to send message' });
  }
};

// Get all contacts (admin only)
const getContacts = async (req, res) => {
  try {
    const contacts = await Contact.findAll({
      order: [['createdAt', 'DESC']]
    });
    res.json(contacts);
  } catch (error) {
    console.error('Error fetching contacts:', error);
    res.status(500).json({ message: 'Failed to fetch contacts' });
  }
};

// Delete contact (admin only)
const deleteContact = async (req, res) => {
  try {
    const { id } = req.params;
    
    const contact = await Contact.findByPk(id);
    
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    
    await contact.destroy();
    res.json({ message: 'Contact deleted successfully' });
  } catch (error) {
    console.error('Error deleting contact:', error);
    res.status(500).json({ message: 'Failed to delete contact' });
  }
};

// Update contact status (admin only)
const updateContactStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const contact = await Contact.findByPk(id);
    
    if (!contact) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    
    contact.status = status;
    await contact.save();
    
    res.json({ message: 'Contact status updated', contact });
  } catch (error) {
    console.error('Error updating contact status:', error);
    res.status(500).json({ message: 'Failed to update contact status' });
  }
};

module.exports = {
  submitContact,
  getContacts,
  deleteContact,
  updateContactStatus
};
