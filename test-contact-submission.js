const axios = require('axios');

const testContactSubmission = async () => {
  try {
    console.log('🧪 Testing contact form submission...\n');
    
    const contactData = {
      name: 'Test User',
      email: 'testuser@example.com',
      subject: 'Test Contact Form Submission',
      message: 'This is a test message to verify that contacts are saved to PostgreSQL database and emails are sent correctly.'
    };
    
    console.log('📤 Submitting contact form with data:');
    console.log('   Name:', contactData.name);
    console.log('   Email:', contactData.email);
    console.log('   Subject:', contactData.subject);
    console.log('   Message:', contactData.message);
    console.log('');
    
    const response = await axios.post('http://localhost:5000/api/contact/submit', contactData);
    
    console.log('✅ Response Status:', response.status);
    console.log('✅ Response Data:', response.data);
    console.log('');
    console.log('🎉 Contact form submission successful!');
    console.log('');
    console.log('📋 Next steps:');
    console.log('   1. Check the backend server logs for email sending confirmation');
    console.log('   2. Check admin email inbox for notification');
    console.log('   3. Check user email inbox for "Thank You" confirmation');
    console.log('   4. Verify contact is saved in PostgreSQL database');
    
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
};

testContactSubmission();
