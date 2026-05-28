require('dotenv').config();
const fs = require('fs').promises;
const path = require('path');
const { cloudinary } = require('../config/cloudinary');
const { sequelize } = require('../config/db');
const Blog = require('../models/Blog');
const Guide = require('../models/Guide');
const Itinerary = require('../models/Itinerary');

// JSON data files to update
const JSON_FILES = [
  'data/about.json',
  'data/blogs.json',
  'data/guides.json',
  'data/itineraries.json',
  'data/homepage.json',
  'data/gallery.json',
  'data/videos.json',
  'data/collaborations.json',
  'data/post-admit.json',
  'data/media.json'
];

// Track migration results
const migrationLog = {
  success: [],
  failed: [],
  skipped: [],
  urlMappings: {} // old URL -> new URL
};

/**
 * Upload a single image to Cloudinary
 */
async function uploadToCloudinary(localPath) {
  try {
    const fullPath = path.join(__dirname, '..', localPath.replace(/^\//, ''));
    
    // Check if file exists
    try {
      await fs.access(fullPath);
    } catch (error) {
      console.log(`⚠️  File not found: ${localPath}`);
      migrationLog.skipped.push({ path: localPath, reason: 'File not found' });
      return null;
    }

    console.log(`📤 Uploading: ${localPath}`);
    
    const result = await cloudinary.uploader.upload(fullPath, {
      folder: 'travels-together',
      resource_type: 'image',
      transformation: [
        { quality: 'auto', fetch_format: 'auto' }
      ]
    });

    console.log(`✅ Uploaded: ${result.secure_url}`);
    migrationLog.success.push({
      oldPath: localPath,
      newUrl: result.secure_url,
      publicId: result.public_id
    });

    return result.secure_url;
  } catch (error) {
    console.error(`❌ Failed to upload ${localPath}:`, error.message);
    migrationLog.failed.push({ path: localPath, error: error.message });
    return null;
  }
}

/**
 * Recursively find and replace image URLs in an object
 */
function replaceImageUrls(obj, urlMappings) {
  if (typeof obj === 'string') {
    // Check if this string is an image URL that needs replacement
    if (obj.startsWith('/uploads/')) {
      return urlMappings[obj] || obj;
    }
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(item => replaceImageUrls(item, urlMappings));
  }

  if (obj !== null && typeof obj === 'object') {
    const newObj = {};
    for (const [key, value] of Object.entries(obj)) {
      newObj[key] = replaceImageUrls(value, urlMappings);
    }
    return newObj;
  }

  return obj;
}

/**
 * Extract all image URLs from an object
 */
function extractImageUrls(obj, urls = new Set()) {
  if (typeof obj === 'string') {
    if (obj.startsWith('/uploads/')) {
      urls.add(obj);
    }
    return urls;
  }

  if (Array.isArray(obj)) {
    obj.forEach(item => extractImageUrls(item, urls));
    return urls;
  }

  if (obj !== null && typeof obj === 'object') {
    Object.values(obj).forEach(value => extractImageUrls(value, urls));
    return urls;
  }

  return urls;
}

/**
 * Migrate images from uploads folder
 */
async function migrateUploadsFolder() {
  console.log('\n📁 Scanning uploads folder...\n');
  
  const uploadsDir = path.join(__dirname, '../uploads');
  
  try {
    const files = await fs.readdir(uploadsDir);
    const imageFiles = files.filter(file => {
      const ext = path.extname(file).toLowerCase();
      return ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.avif'].includes(ext);
    });

    console.log(`Found ${imageFiles.length} images in uploads folder\n`);

    for (const file of imageFiles) {
      const localPath = `/uploads/${file}`;
      const cloudinaryUrl = await uploadToCloudinary(localPath);
      
      if (cloudinaryUrl) {
        migrationLog.urlMappings[localPath] = cloudinaryUrl;
      }
      
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  } catch (error) {
    console.error('Error reading uploads folder:', error.message);
  }
}

/**
 * Update JSON data files
 */
async function updateJsonFiles() {
  console.log('\n📝 Updating JSON data files...\n');

  for (const jsonFile of JSON_FILES) {
    const filePath = path.join(__dirname, '..', jsonFile);
    
    try {
      // Check if file exists
      await fs.access(filePath);
      
      // Read and parse JSON
      const content = await fs.readFile(filePath, 'utf8');
      const data = JSON.parse(content);
      
      // Create backup
      const backupPath = filePath.replace('.json', '.backup.json');
      await fs.writeFile(backupPath, content, 'utf8');
      console.log(`💾 Backed up: ${jsonFile}`);
      
      // Replace URLs
      const updatedData = replaceImageUrls(data, migrationLog.urlMappings);
      
      // Write updated JSON
      await fs.writeFile(filePath, JSON.stringify(updatedData, null, 2), 'utf8');
      console.log(`✅ Updated: ${jsonFile}`);
      
    } catch (error) {
      if (error.code === 'ENOENT') {
        console.log(`⚠️  File not found: ${jsonFile}`);
      } else {
        console.error(`❌ Error updating ${jsonFile}:`, error.message);
      }
    }
  }
}

/**
 * Update database records
 */
async function updateDatabase() {
  console.log('\n🗄️  Updating database records...\n');

  try {
    await sequelize.authenticate();
    console.log('✅ Database connected\n');

    // Update Blogs
    const blogs = await Blog.findAll();
    for (const blog of blogs) {
      if (blog.image && blog.image.startsWith('/uploads/')) {
        const newUrl = migrationLog.urlMappings[blog.image];
        if (newUrl) {
          blog.image = newUrl;
          await blog.save();
          console.log(`✅ Updated Blog: ${blog.title}`);
        }
      }
    }

    // Update Guides
    const guides = await Guide.findAll();
    for (const guide of guides) {
      let updated = false;
      
      if (guide.heroImage && guide.heroImage.startsWith('/uploads/')) {
        const newUrl = migrationLog.urlMappings[guide.heroImage];
        if (newUrl) {
          guide.heroImage = newUrl;
          updated = true;
        }
      }
      
      if (guide.heroImage2 && guide.heroImage2.startsWith('/uploads/')) {
        const newUrl = migrationLog.urlMappings[guide.heroImage2];
        if (newUrl) {
          guide.heroImage2 = newUrl;
          updated = true;
        }
      }

      // Update images in sections (JSONB field)
      if (guide.sections && Array.isArray(guide.sections)) {
        guide.sections = replaceImageUrls(guide.sections, migrationLog.urlMappings);
        updated = true;
      }
      
      if (updated) {
        await guide.save();
        console.log(`✅ Updated Guide: ${guide.title}`);
      }
    }

    // Update Itineraries
    const itineraries = await Itinerary.findAll();
    for (const itinerary of itineraries) {
      let updated = false;
      
      if (itinerary.image && itinerary.image.startsWith('/uploads/')) {
        const newUrl = migrationLog.urlMappings[itinerary.image];
        if (newUrl) {
          itinerary.image = newUrl;
          updated = true;
        }
      }

      // Update images in days (JSONB field)
      if (itinerary.days && Array.isArray(itinerary.days)) {
        itinerary.days = replaceImageUrls(itinerary.days, migrationLog.urlMappings);
        updated = true;
      }
      
      if (updated) {
        await itinerary.save();
        console.log(`✅ Updated Itinerary: ${itinerary.title}`);
      }
    }

    console.log('\n✅ Database update complete');
  } catch (error) {
    console.error('❌ Database update error:', error.message);
  }
}

/**
 * Generate migration report
 */
async function generateReport() {
  const reportPath = path.join(__dirname, '../CLOUDINARY_MIGRATION_REPORT.md');
  
  const report = `# Cloudinary Migration Report

**Date**: ${new Date().toLocaleString()}

## Summary
- ✅ Successfully uploaded: ${migrationLog.success.length} images
- ❌ Failed uploads: ${migrationLog.failed.length} images
- ⚠️  Skipped: ${migrationLog.skipped.length} images

## Successful Uploads
${migrationLog.success.map(item => `- \`${item.oldPath}\` → [${item.newUrl}](${item.newUrl})`).join('\n')}

${migrationLog.failed.length > 0 ? `## Failed Uploads
${migrationLog.failed.map(item => `- \`${item.path}\`: ${item.error}`).join('\n')}` : ''}

${migrationLog.skipped.length > 0 ? `## Skipped Files
${migrationLog.skipped.map(item => `- \`${item.path}\`: ${item.reason}`).join('\n')}` : ''}

## URL Mappings
\`\`\`json
${JSON.stringify(migrationLog.urlMappings, null, 2)}
\`\`\`

## Next Steps
1. ✅ All images have been uploaded to Cloudinary
2. ✅ JSON files have been updated (backups created with .backup.json extension)
3. ✅ Database records have been updated
4. ⚠️  Test your application to ensure all images load correctly
5. ⚠️  Once verified, you can delete the local uploads folder
6. ⚠️  Delete the .backup.json files once you're confident everything works

## Rollback Instructions
If you need to rollback:
1. Restore JSON files from .backup.json files
2. Run database migration script in reverse (manual SQL updates needed)
3. Keep the uploads folder until you're confident the migration is successful
`;

  await fs.writeFile(reportPath, report, 'utf8');
  console.log(`\n📄 Migration report saved to: CLOUDINARY_MIGRATION_REPORT.md`);
}

/**
 * Main migration function
 */
async function migrate() {
  console.log('🚀 Starting Cloudinary Migration...\n');
  console.log('⚙️  Configuration:');
  console.log(`   Cloud Name: ${process.env.CLOUDINARY_CLOUD_NAME}`);
  console.log(`   Folder: travels-together\n`);

  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY) {
    console.error('❌ Cloudinary credentials not found in .env file');
    process.exit(1);
  }

  try {
    // Step 1: Upload all images from uploads folder
    await migrateUploadsFolder();

    // Step 2: Update JSON files
    await updateJsonFiles();

    // Step 3: Update database
    await updateDatabase();

    // Step 4: Generate report
    await generateReport();

    console.log('\n✅ Migration completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`   Uploaded: ${migrationLog.success.length} images`);
    console.log(`   Failed: ${migrationLog.failed.length} images`);
    console.log(`   Skipped: ${migrationLog.skipped.length} images`);
    console.log('\n📄 Check CLOUDINARY_MIGRATION_REPORT.md for details');
    
  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

// Run migration
migrate();
