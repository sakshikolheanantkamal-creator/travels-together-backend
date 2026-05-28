const http = require('http');

async function testContact() {
  const data = JSON.stringify({
    name: 'Test User',
    email: 'sakshikolhe.anantkamal@gmail.com',
    subject: 'Test Subject',
    message: 'This is a test message to verify email sending works!'
  });

  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/contact',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': data.length
    }
  };

  console.log('Testing contact endpoint...');
  
  const req = http.request(options, (res) => {
    let responseData = '';

    res.on('data', (chunk) => {
      responseData += chunk;
    });

    res.on('end', () => {
      console.log('✅ Response received!');
      console.log('Status:', res.statusCode);
      console.log('Data:', responseData);
    });
  });

  req.on('error', (error) => {
    console.error('❌ Error:', error.message);
  });

  req.write(data);
  req.end();
}

testContact();
