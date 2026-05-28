require('dotenv').config();
const jwt = require('jsonwebtoken');

// Generate a test token
const token = jwt.sign({ id: 1 }, process.env.JWT_SECRET || 'your-secret-key-here');

console.log('🔑 Test Token:', token);
console.log('\n📡 Testing Newsletter API...\n');

// Test the newsletter endpoint
fetch('http://localhost:5000/api/newsletter', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
})
  .then(res => {
    console.log('✅ Response Status:', res.status);
    return res.json();
  })
  .then(data => {
    console.log('📊 Newsletter Subscribers:', data.length);
    console.log('\n📧 Subscribers:');
    data.forEach((sub, i) => {
      console.log(`   ${i + 1}. ${sub.email} - ${new Date(sub.createdAt).toLocaleString()}`);
    });
  })
  .catch(err => {
    console.error('❌ Error:', err.message);
  });
