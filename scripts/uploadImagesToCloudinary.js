require('dotenv').config();
const fs = require('fs').promises;
const path = require('path');
const { cloudinary } = require('../config/cloudinary');

/**
 * Simple script to upload all images from uploads folder to Cloudinary
 * This doesn't update any database or JSON files - just uploads images
 */

async function uploadImages() {
  console.log('🚀 Starting image upload to Cloudinary...\n');
  console.log(`Cloud Name: ${process.env.CLOUDINARY_CLOUD_NAME}`);
  console.log(`Folder: travels-together\n`);

  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY) {
    console.error('❌ Cloudinary credentials not found in .env file');
    process.exit(1);
  }

  const uploadsDir = path.join(__dirname, '../uploads');
  const results = {
    success: [],
    failed: [],
    total: 0
  };

  try {
    const files = await fs.readdir(uploadsDir);
    const imageFiles = files.filter(file => {
      const ext = path.extname(file).toLowerCase();
      return ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.avif'].includes(ext);
    });

    results.total = imageFiles.length;
    console.log(`Found ${imageFiles.length} images to upload\n`);

    for (let i = 0; i < imageFiles.length; i++) {
      const file = imageFiles[i];
      const filePath = path.join(uploadsDir, file);
      
      try {
        console.log(`[${i + 1}/${imageFiles.length}] Uploading: ${file}`);
        
        const result = await cloudinary.uploader.upload(filePath, {
          folder: 'travels-together',
          resource_type: 'image',
          public_id: path.parse(file).name, // Use original filename without extension
          transformation: [
            { quality: 'auto', fetch_format: 'auto' }
          ]
        });

        console.log(`✅ Success: ${result.secure_url}\n`);
        results.success.push({
          filename: file,
          url: result.secure_url,
          publicId: result.public_id
        });

        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 500));
        
      } catch (error) {
        console.error(`❌ Failed: ${error.message}\n`);
        results.failed.push({
          filename: file,
          error: error.message
        });
      }
    }

    // Save results to JSON file
    const reportPath = path.join(__dirname, '../cloudinary-upload-results.json');
    await fs.writeFile(reportPath, JSON.stringify(results, null, 2), 'utf8');

    console.log('\n' + '='.repeat(50));
    console.log('📊 Upload Summary');
    console.log('='.repeat(50));
    console.log(`Total images: ${results.total}`);
    console.log(`✅ Successful: ${results.success.length}`);
    console.log(`❌ Failed: ${results.failed.length}`);
    console.log(`\n📄 Detailed results saved to: cloudinary-upload-results.json`);

    if (results.failed.length > 0) {
      console.log('\n❌ Failed uploads:');
      results.failed.forEach(item => {
        console.log(`   - ${item.filename}: ${item.error}`);
      });
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

uploadImages();
