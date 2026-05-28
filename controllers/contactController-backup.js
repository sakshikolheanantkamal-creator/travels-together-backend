const fs = require('fs').promises;
const path = require('path');
const nodemailer = require('nodemailer');

const CONTACTS_FILE = path.join(__dirname, '../data/contacts.json');

// Ensure contacts file exists
const ensureContactsFile = async () => {
  try {
    await fs.access(CONTACTS_FILE);
  } catch {
    await fs.writeFile(CONTACTS_FILE, JSON.stringify([], null, 2));
  }
};

// Create email transporter
const createTransporter = () => {
  // Check if SMTP credentials are configured
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.warn('⚠️ SMTP credentials not configured. Emails will not be sent.');
    return null;
  }

  try {
    console.log('🔧 Creating email transporter...');
    console.log('   SMTP Host:', process.env.SMTP_HOST || 'smtp.gmail.com');
    console.log('   SMTP Port:', process.env.SMTP_PORT || 587);
    console.log('   SMTP User:', process.env.SMTP_USER);
    
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      tls: {
        rejectUnauthorized: false
      },
      debug: true, // Enable debug output
      logger: true // Log to console
    });
    
    console.log('✅ Email transporter created successfully');
    return transporter;
  } catch (error) {
    console.error('❌ Error creating email transporter:', error);
    return null;
  }
};

// Send email notification
const sendEmailNotification = async (contactData) => {
  const transporter = createTransporter();
  
  if (!transporter) {
    console.log('Email transporter not available. Skipping email notification.');
    return false;
  }

  try {
    console.log('📧 Preparing to send emails for contact:', contactData.email);
    
    // Email to admin
    const adminMailOptions = {
      from: `"Contact Form - ${contactData.name}" <${process.env.SMTP_USER}>`,
      to: process.env.ADMIN_EMAIL || process.env.SMTP_USER,
      replyTo: contactData.email,
      subject: `🔔 New Contact: ${contactData.subject}`,
      html: `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 650px; margin: 0 auto; background: #ffffff;">
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #059669 0%, #047857 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 700;">
              🔔 New Contact Form Submission
            </h1>
            <p style="color: #d1fae5; margin: 8px 0 0 0; font-size: 14px;">
              ${new Date(contactData.timestamp).toLocaleString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
          
          <!-- Body -->
          <div style="padding: 30px; background: #ffffff;">
            <!-- Contact Info Card -->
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
            
            <!-- Message Card -->
            <div style="background: #eff6ff; border-left: 4px solid #2563eb; padding: 20px; border-radius: 6px; margin: 0 0 25px 0;">
              <h3 style="color: #1e40af; margin: 0 0 12px 0; font-size: 16px; font-weight: 600;">
                💬 Message Content
              </h3>
              <p style="color: #1f2937; font-size: 15px; line-height: 1.6; margin: 0; white-space: pre-wrap;">
                ${contactData.message}
              </p>
            </div>
            
            <!-- Action Button -->
            <div style="text-align: center; margin: 30px 0 0 0;">
              <a href="mailto:${contactData.email}?subject=Re: ${encodeURIComponent(contactData.subject)}" 
                 style="display: inline-block; background: #2563eb; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px; box-shadow: 0 4px 6px rgba(37, 99, 235, 0.2);">
                📧 Reply to ${contactData.name}
              </a>
            </div>
          </div>
          
          <!-- Footer -->
          <div style="background: #f9fafb; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; border-top: 1px solid #e5e7eb;">
            <p style="color: #6b7280; font-size: 12px; margin: 0;">
              This notification was sent from your website's contact form
            </p>
          </div>
        </div>
      `,
    };

    // Confirmation email to user
    const userMailOptions = {
      from: `"The Travellers Together" <${process.env.SMTP_USER}>`,
      to: contactData.email,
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
              Hi <strong>${contactData.name}</strong>,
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
                <strong>Subject:</strong> ${contactData.subject}
              </p>
              <p style="color: #374151; font-size: 14px; margin: 0 0 12px 0;">
                <strong>Message:</strong>
              </p>
              <p style="color: #4b5563; font-size: 14px; line-height: 1.5; margin: 0; font-style: italic; white-space: pre-wrap;">
                "${contactData.message}"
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

    console.log('📤 Sending admin email to:', process.env.ADMIN_EMAIL);
    console.log('📤 Sending user confirmation email to:', contactData.email);

    // Send emails with timeout
    const results = await Promise.race([
      Promise.all([
        transporter.sendMail(adminMailOptions),
        transporter.sendMail(userMailOptions)
      ]),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Email timeout')), 10000)
      )
    ]);

    console.log('✅ Both emails sent successfully!');
    console.log('   - Admin notification sent');
    console.log('   - User confirmation sent to:', contactData.email);
    return true;
  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    console.error('   Full error:', error);
    return false;
  }
};

// Submit contact form
const submitContact = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    console.log('📝 New contact form submission received');
    console.log('   Name:', name);
    console.log('   Email:', email);
    console.log('   Subject:', subject);

    // Validation
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email, and message are required' });
    }

    if (!email.includes('@')) {
      return res.status(400).json({ message: 'Invalid email address' });
    }

    await ensureContactsFile();

    // Read existing contacts
    const data = await fs.readFile(CONTACTS_FILE, 'utf8');
    const contacts = JSON.parse(data);

    // Create new contact entry
    const newContact = {
      id: Date.now().toString(),
      name,
      email,
      subject: subject || 'No subject',
      message,
      timestamp: new Date().toISOString(),
      status: 'unread'
    };

    // Add to contacts
    contacts.push(newContact);

    // Save to file
    await fs.writeFile(CONTACTS_FILE, JSON.stringify(contacts, null, 2));
    console.log('✅ Contact saved to database');

    // Send email notifications synchronously
    console.log('📧 Starting email notification process...');
    try {
      const emailSuccess = await sendEmailNotification(newContact);
      if (emailSuccess) {
        console.log('✅ Email notifications completed successfully');
      } else {
        console.log('⚠️ Email notifications failed but contact was saved');
      }
    } catch (emailError) {
      console.error('❌ Email notification error:', emailError.message);
      console.error('   Stack:', emailError.stack);
    }

    // Always return success to user even if email fails
    res.status(200).json({ 
      message: 'Message sent successfully',
      contact: newContact
    });
  } catch (error) {
    console.error('❌ Error submitting contact:', error);
    res.status(500).json({ message: 'Failed to send message' });
  }
};

// Get all contacts (admin only)
const getContacts = async (req, res) => {
  try {
    await ensureContactsFile();
    const data = await fs.readFile(CONTACTS_FILE, 'utf8');
    const contacts = JSON.parse(data);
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
    await ensureContactsFile();
    
    const data = await fs.readFile(CONTACTS_FILE, 'utf8');
    const contacts = JSON.parse(data);
    
    const filteredContacts = contacts.filter(contact => contact.id !== id);
    
    if (filteredContacts.length === contacts.length) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    
    await fs.writeFile(CONTACTS_FILE, JSON.stringify(filteredContacts, null, 2));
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
    
    await ensureContactsFile();
    const data = await fs.readFile(CONTACTS_FILE, 'utf8');
    const contacts = JSON.parse(data);
    
    const contactIndex = contacts.findIndex(contact => contact.id === id);
    
    if (contactIndex === -1) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    
    contacts[contactIndex].status = status;
    
    await fs.writeFile(CONTACTS_FILE, JSON.stringify(contacts, null, 2));
    res.json({ message: 'Contact status updated', contact: contacts[contactIndex] });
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
