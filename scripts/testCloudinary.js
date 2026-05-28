require('dotenv').config();
const { cloudinary } = require('../config/cloudinary');
const path = require('path');

/**
 * Test Cloudinary connection and configuration
 */
async function testCloudinary() {
  console.log('🧪 Testing Cloudinary Configuration...\n');

  // Check environment variables
  console.log('📋 Environment Variables:');
  console.log(`   CLOUDINARY_CLOUD_NAME: ${process.env.CLOUDINARY_CLOUD_NAME ? '✅ Set' : '❌ Missing'}`);
  console.log(`   CLOUDINARY_API_KEY: ${process.env.CLOUDINARY_API_KEY ? '✅ Set' : '❌ Missing'}`);
  console.log(`   CLOUDINARY_API_SECRET: ${process.env.CLOUDINARY_API_SECRET ? '✅ Set' : '❌ Missing'}`);
  console.log();

  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    console.error('❌ Cloudinary credentials are missing in .env file');
    console.log('\nPlease add the following to your .env file:');
    console.log('CLOUDINARY_CLOUD_NAME=your_cloud_name');
    console.log('CLOUDINARY_API_KEY=your_api_key');
    console.log('CLOUDINARY_API_SECRET=your_api_secret');
    process.exit(1);
  }

  try {
    // Test 1: Ping Cloudinary API
    console.log('🔌 Testing API Connection...');
    const pingResult = await cloudinary.api.ping();
    console.log('✅ API Connection successful:', pingResult);
    console.log();

    // Test 2: Get account usage
    console.log('📊 Checking Account Usage...');
    const usage = await cloudinary.api.usage();
    console.log('✅ Account Usage:');
    console.log(`   Plan: ${usage.plan}`);
    console.log(`   Credits: ${usage.credits?.usage || 0} / ${usage.credits?.limit || 'unlimited'}`);
    console.log(`   Storage: ${(usage.storage?.usage / 1024 / 1024).toFixed(2)} MB / ${(usage.storage?.limit / 1024 / 1024).toFixed(2)} MB`);
    console.log(`   Bandwidth: ${(usage.bandwidth?.usage / 1024 / 1024).toFixed(2)} MB / ${(usage.bandwidth?.limit / 1024 / 1024).toFixed(2)} MB`);
    console.log(`   Transformations: ${usage.transformations?.usage || 0} / ${usage.transformations?.limit || 'unlimited'}`);
    console.log();

    // Test 3: List resources in travels-together folder
    console.log('📁 Checking travels-together folder...');
    try {
      const resources = await cloudinary.api.resources({
        type: 'upload',
        prefix: 'travels-together/',
        max_results: 10
      });
      console.log(`✅ Found ${resources.resources.length} existing images in travels-together folder`);
      if (resources.resources.length > 0) {
        console.log('   Sample images:');
        resources.resources.slice(0, 5).forEach(resource => {
          console.log(`   - ${resource.public_id}`);
        });
      }
    } catch (error) {
      if (error.error?.http_code === 404) {
        console.log('✅ travels-together folder is empty (will be created on first upload)');
      } else {
        throw error;
      }
    }
    console.log();

    // Test 4: Test upload with a sample image
    console.log('📤 Testing Image Upload...');
    const uploadsDir = path.join(__dirname, '../uploads');
    const fs = require('fs');
    
    if (fs.existsSync(uploadsDir)) {
      const files = fs.readdirSync(uploadsDir);
      const imageFiles = files.filter(file => {
        const ext = path.extname(file).toLowerCase();
        return ['.jpg', '.jpeg', '.png', '.webp'].includes(ext);
      });

      if (imageFiles.length > 0) {
        const testImage = path.join(uploadsDir, imageFiles[0]);
        console.log(`   Uploading test image: ${imageFiles[0]}`);
        
        const uploadResult = await cloudinary.uploader.upload(testImage, {
          folder: 'travels-together/test',
          public_id: 'test-upload',
          overwrite: true,
          transformation: [
            { quality: 'auto', fetch_format: 'auto' }
          ]
        });

        console.log('✅ Test upload successful!');
        console.log(`   URL: ${uploadResult.secure_url}`);
        console.log(`   Public ID: ${uploadResult.public_id}`);
        console.log(`   Format: ${uploadResult.format}`);
        console.log(`   Size: ${(uploadResult.bytes / 1024).toFixed(2)} KB`);
        console.log();

        // Clean up test image
        console.log('🧹 Cleaning up test image...');
        await cloudinary.uploader.destroy(uploadResult.public_id);
        console.log('✅ Test image deleted');
      } else {
        console.log('⚠️  No images found in uploads folder to test with');
      }
    } else {
      console.log('⚠️  Uploads folder not found');
    }

    console.log('\n' + '='.repeat(50));
    console.log('✅ All tests passed! Cloudinary is ready to use.');
    console.log('='.repeat(50));
    console.log('\nYou can now run the migration script:');
    console.log('   node scripts/migrateToCloudinary.js');
    console.log('\nOr upload images only:');
    console.log('   node scripts/uploadImagesToCloudinary.js');

  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    
    if (error.error?.message) {
      console.error('   Error details:', error.error.message);
    }
    
    console.log('\n💡 Troubleshooting:');
    console.log('   1. Verify your credentials in .env file');
    console.log('   2. Check if credentials have no extra spaces');
    console.log('   3. Ensure you copied the correct values from Cloudinary dashboard');
    console.log('   4. Try regenerating your API credentials in Cloudinary');
    
    process.exit(1);
  }
}

testCloudinary();
