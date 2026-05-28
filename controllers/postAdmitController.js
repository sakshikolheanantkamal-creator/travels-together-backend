const Lead = require('../models/Lead');
const emailService = require('../services/emailService');

const addLead = async (req, res, next) => {
  try {
    const { email, guide, timestamp } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // 1. Persist Lead to Database
    try {
      await Lead.create({
        email,
        guide,
        otp,
        timestamp: timestamp || new Date()
      });
    } catch (dbErr) {
      console.error('Database Save Error:', dbErr);
    }

    // 2. Attempt Email Delivery
    let emailSent = false;
    let emailError = null;

    // Check if email credentials are configured in .env
    const isConfigured = process.env.EMAIL_USER && 
                         process.env.EMAIL_PASS && 
                         !process.env.EMAIL_USER.includes('your-email') &&
                         !process.env.EMAIL_PASS.includes('REPLACE_WITH');

    if (isConfigured) {
      try {
        // Send to the requesting user
        await emailService.sendOTPEmail(email, otp, guide);
        
        // If an ADMIN_EMAIL is set, send a notification there too
        if (process.env.ADMIN_EMAIL && process.env.ADMIN_EMAIL !== email) {
           try {
             await emailService.sendOTPEmail(process.env.ADMIN_EMAIL, otp, `(ADMIN COPY) ${guide}`);
           } catch (adminErr) {
             console.error('Admin Email failed:', adminErr);
           }
        }
        
        emailSent = true;
      } catch (err) {
        emailError = err.message || 'Nodemailer failed';
      }
    } else {
      emailError = 'SMTP Credentials not configured in .env';
    }

    // 3. Return Response (Always include OTP for frontend verification)
    return res.status(201).json({
      success: true,
      message: emailSent 
        ? `Verification code sent to ${email}` 
        : 'OTP generated (Email not sent)',
      otp: otp, // Returned for frontend verification
      emailSent,
      emailError,
      destination: email
    });

  } catch (error) {
    console.error('AddLead Error:', error);
    res.status(500).json({ success: false, message: 'Server error during lead capture' });
  }
};

const getLeads = async (req, res, next) => {
  try {
    const leads = await Lead.findAll({
      order: [['timestamp', 'DESC']]
    });
    res.json(leads);
  } catch (error) {
    next(error);
  }
};

const deleteLead = async (req, res, next) => {
  try {
    const { id } = req.params;
    await Lead.destroy({ where: { id } });
    res.json({ message: 'Lead deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addLead,
  getLeads,
  deleteLead
};
