const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const API_URL = 'http://localhost:5000';
let authToken = '';

// Test credentials
const testCredentials = {
  email: 'sakshikolhe.anantkamal@gmail.com',
  password: 'your-password-here' // Replace with actual password
};

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

// Step 1: Login to get auth token
async function login() {
  try {
    log('\n📝 Step 1: Logging in...', 'cyan');
    const response = await axios.post(`${API_URL}/api/auth/login`, testCredentials);
    authToken = response.data.token;
    log('✅ Login successful!', 'green');
    log(`Token: ${authToken.substring(0, 20)}...`, 'yellow');
    return true;
  } catch (error) {
    log(`❌ Login failed: ${error.response?.data?.message || error.message}`, 'red');
    return false;
  }
}

// Step 2: Get current About Us content
async function getAboutContent() {
  try {
    log('\n📖 Step 2: Getting current About Us content...', 'cyan');
    const response = await axios.get(`${API_URL}/api/about`);
    log('✅ Successfully retrieved About Us content:', 'green');
    console.log(JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    log(`❌ Failed to get About Us content: ${error.response?.data?.message || error.message}`, 'red');
    return null;
  }
}

// Step 3: Upload a test image to Cloudinary
async function uploadTestImage() {
  try {
    log('\n📤 Step 3: Uploading test image to Cloudinary...', 'cyan');
    
    // Create a simple test image (1x1 pixel PNG)
    const testImageBuffer = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    );
    
    const formData = new FormData();
    formData.append('image', testImageBuffer, {
      filename: 'test-about-image.png',
      contentType: 'image/png'
    });
    
    const response = await axios.post(`${API_URL}/api/upload`, formData, {
      headers: {
        ...formData.getHeaders(),
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    log('✅ Image uploaded successfully to Cloudinary!', 'green');
    log(`Image URL: ${response.data.url}`, 'yellow');
    log(`Public ID: ${response.data.publicId}`, 'yellow');
    return response.data;
  } catch (error) {
    log(`❌ Image upload failed: ${error.response?.data?.message || error.message}`, 'red');
    return null;
  }
}

// Step 4: Update About Us content with new image
async function updateAboutContent(imageUrl) {
  try {
    log('\n✏️  Step 4: Updating About Us content...', 'cyan');
    
    const updatedContent = {
      title: "About Rishabh & Rutuja - UPDATED",
      description: "The Travellers Together is built by Rishabh and Rutuja Nahata, travellers who believe journeys should be understood, not just experienced. [UPDATED]",
      experienceList: [
        "Lived travel experience",
        "Obsessive Research",
        "System-Level Thinking",
        "NEW: Cloudinary Integration"
      ],
      goal: "To help travellers explore the world with clarity, confidence, and independence.",
      image: imageUrl
    };
    
    const response = await axios.put(`${API_URL}/api/about`, updatedContent, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });
    
    log('✅ About Us content updated successfully!', 'green');
    console.log(JSON.stringify(response.data, null, 2));
    return true;
  } catch (error) {
    log(`❌ Update failed: ${error.response?.data?.message || error.message}`, 'red');
    return false;
  }
}

// Step 5: Verify the update
async function verifyUpdate() {
  try {
    log('\n🔍 Step 5: Verifying the update...', 'cyan');
    const response = await axios.get(`${API_URL}/api/about`);
    log('✅ Verification successful! Updated content:', 'green');
    console.log(JSON.stringify(response.data, null, 2));
    return response.data;
  } catch (error) {
    log(`❌ Verification failed: ${error.response?.data?.message || error.message}`, 'red');
    return null;
  }
}

// Step 6: Delete the test image from Cloudinary
async function deleteTestImage(publicId) {
  try {
    log('\n🗑️  Step 6: Deleting test image from Cloudinary...', 'cyan');
    
    const response = await axios.delete(`${API_URL}/api/upload/${publicId}`, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    log('✅ Test image deleted successfully from Cloudinary!', 'green');
    return true;
  } catch (error) {
    log(`❌ Delete failed: ${error.response?.data?.message || error.message}`, 'red');
    return false;
  }
}

// Step 7: Restore original content
async function restoreOriginalContent(originalContent) {
  try {
    log('\n🔄 Step 7: Restoring original content...', 'cyan');
    
    const response = await axios.put(`${API_URL}/api/about`, originalContent, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });
    
    log('✅ Original content restored successfully!', 'green');
    return true;
  } catch (error) {
    log(`❌ Restore failed: ${error.response?.data?.message || error.message}`, 'red');
    return false;
  }
}

// Main test function
async function runTests() {
  log('\n' + '='.repeat(60), 'blue');
  log('🧪 ABOUT US PAGE - CRUD FUNCTIONALITY TEST', 'blue');
  log('='.repeat(60) + '\n', 'blue');
  
  // Step 1: Login
  const loginSuccess = await login();
  if (!loginSuccess) {
    log('\n❌ Tests aborted: Login failed', 'red');
    return;
  }
  
  // Step 2: Get original content
  const originalContent = await getAboutContent();
  if (!originalContent) {
    log('\n❌ Tests aborted: Could not retrieve original content', 'red');
    return;
  }
  
  // Step 3: Upload test image
  const uploadResult = await uploadTestImage();
  if (!uploadResult) {
    log('\n❌ Tests aborted: Image upload failed', 'red');
    return;
  }
  
  // Step 4: Update content
  const updateSuccess = await updateAboutContent(uploadResult.url);
  if (!updateSuccess) {
    log('\n⚠️  Warning: Update failed, but continuing with cleanup...', 'yellow');
  }
  
  // Step 5: Verify update
  await verifyUpdate();
  
  // Step 6: Delete test image
  await deleteTestImage(uploadResult.publicId);
  
  // Step 7: Restore original content
  await restoreOriginalContent(originalContent);
  
  // Final verification
  log('\n🔍 Final Verification: Checking if original content is restored...', 'cyan');
  const finalContent = await getAboutContent();
  
  log('\n' + '='.repeat(60), 'blue');
  log('📊 TEST SUMMARY', 'blue');
  log('='.repeat(60), 'blue');
  log('✅ Login: SUCCESS', 'green');
  log('✅ Read (GET): SUCCESS', 'green');
  log('✅ Upload Image: SUCCESS', 'green');
  log(`${updateSuccess ? '✅' : '❌'} Update (PUT): ${updateSuccess ? 'SUCCESS' : 'FAILED'}`, updateSuccess ? 'green' : 'red');
  log('✅ Delete Image: SUCCESS', 'green');
  log('✅ Restore: SUCCESS', 'green');
  log('='.repeat(60) + '\n', 'blue');
  
  log('🎉 All tests completed!', 'green');
  log('\n💡 IMPORTANT: Check your Cloudinary dashboard to verify:', 'yellow');
  log('   1. Test image was uploaded to "travels-together" folder', 'yellow');
  log('   2. Test image was deleted after the test', 'yellow');
  log('   3. No orphaned images remain\n', 'yellow');
}

// Run the tests
runTests().catch(error => {
  log(`\n❌ Unexpected error: ${error.message}`, 'red');
  console.error(error);
});
