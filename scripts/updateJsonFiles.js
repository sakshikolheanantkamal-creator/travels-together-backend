require('dotenv').config();
const fs = require('fs').promises;
const path = require('path');

// JSON data files to check and update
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
  'data/media.json',
  'data/footer.json',
  'data/stats.json',
  'data/newsletter.json',
  'data/contacts.json',
  'data/admin.json'
];

/**
 * Recursively find all /uploads/ URLs in an object
 */
function findUploadUrls(obj, urls = new Set(), currentPath = '') {
  if (typeof obj === 'string') {
    if (obj.startsWith('/uploads/')) {
      urls.add(obj);
    }
    return urls;
  }

  if (Array.isArray(obj)) {
    obj.forEach((item, index) => {
      findUploadUrls(item, urls, `${currentPath}[${index}]`);
    });
    return urls;
  }

  if (obj !== null && typeof obj === 'object') {
    Object.entries(obj).forEach(([key, value]) => {
      findUploadUrls(value, urls, currentPath ? `${currentPath}.${key}` : key);
    });
    return urls;
  }

  return urls;
}

/**
 * Recursively replace /uploads/ URLs with Cloudinary URLs
 */
function replaceUploadUrls(obj, urlMappings) {
  if (typeof obj === 'string') {
    // Check if this string is an image URL that needs replacement
    if (obj.startsWith('/uploads/')) {
      return urlMappings[obj] || obj;
    }
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(item => replaceUploadUrls(item, urlMappings));
  }

  if (obj !== null && typeof obj === 'object') {
    const newObj = {};
    for (const [key, value] of Object.entries(obj)) {
      newObj[key] = replaceUploadUrls(value, urlMappings);
    }
    return newObj;
  }

  return obj;
}

/**
 * Create backup and update JSON file
 */
async function updateJsonFile(jsonFile, urlMappings) {
  const filePath = path.join(__dirname, '..', jsonFile);
  
  try {
    // Check if file exists
    await fs.access(filePath);
    
    // Read and parse JSON
    const content = await fs.readFile(filePath, 'utf8');
    const data = JSON.parse(content);
    
    // Find all /uploads/ URLs in this file
    const uploadUrls = findUploadUrls(data);
    
    if (uploadUrls.size === 0) {
      console.log(`✅ ${jsonFile} - No /uploads/ URLs found (already migrated or no images)`);
      return { file: jsonFile, status: 'clean', urlsFound: 0 };
    }
    
    console.log(`📝 ${jsonFile} - Found ${uploadUrls.size} /uploads/ URLs`);
    uploadUrls.forEach(url => console.log(`   - ${url}`));
    
    // Create backup
    const backupPath = filePath.replace('.json', '.backup.json');
    await fs.writeFile(backupPath, content, 'utf8');
    console.log(`💾 Created backup: ${jsonFile.replace('.json', '.backup.json')}`);
    
    // Replace URLs
    const updatedData = replaceUploadUrls(data, urlMappings);
    
    // Write updated JSON
    await fs.writeFile(filePath, JSON.stringify(updatedData, null, 2), 'utf8');
    console.log(`✅ Updated: ${jsonFile}\n`);
    
    return { 
      file: jsonFile, 
      status: 'updated', 
      urlsFound: uploadUrls.size,
      urls: Array.from(uploadUrls)
    };
    
  } catch (error) {
    if (error.code === 'ENOENT') {
      console.log(`⚠️  File not found: ${jsonFile}\n`);
      return { file: jsonFile, status: 'not_found', urlsFound: 0 };
    } else if (error instanceof SyntaxError) {
      console.error(`❌ Invalid JSON in ${jsonFile}: ${error.message}\n`);
      return { file: jsonFile, status: 'error', error: 'Invalid JSON', urlsFound: 0 };
    } else {
      console.error(`❌ Error processing ${jsonFile}: ${error.message}\n`);
      return { file: jsonFile, status: 'error', error: error.message, urlsFound: 0 };
    }
  }
}

/**
 * Main function
 */
async function updateAllJsonFiles() {
  console.log('🚀 Starting JSON Files Update...\n');
  console.log('This script will:');
  console.log('1. Scan all JSON files for /uploads/ URLs');
  console.log('2. Create .backup.json files for files that need updates');
  console.log('3. Replace /uploads/ URLs with Cloudinary URLs\n');
  console.log('='.repeat(60) + '\n');

  // URL mappings - you can customize this
  // If you've already uploaded images to Cloudinary, add the mappings here
  const urlMappings = {
    // Example:
    // '/uploads/image-1779711832102.jpg': 'https://res.cloudinary.com/your-cloud/image/upload/v1234567890/travels-together/image-1779711832102.jpg',
  };

  // Check if we have URL mappings
  if (Object.keys(urlMappings).length === 0) {
    console.log('⚠️  No URL mappings provided.');
    console.log('This script will scan files and create backups, but won\'t replace URLs.\n');
    console.log('To replace URLs, either:');
    console.log('1. Run the full migration script: node scripts/migrateToCloudinary.js');
    console.log('2. Or add URL mappings to this script manually\n');
    console.log('Proceeding with scan only...\n');
  }

  const results = {
    updated: [],
    clean: [],
    notFound: [],
    errors: [],
    totalUrlsFound: 0
  };

  // Process each JSON file
  for (const jsonFile of JSON_FILES) {
    const result = await updateJsonFile(jsonFile, urlMappings);
    
    results.totalUrlsFound += result.urlsFound;
    
    switch (result.status) {
      case 'updated':
        results.updated.push(result);
        break;
      case 'clean':
        results.clean.push(result);
        break;
      case 'not_found':
        results.notFound.push(result);
        break;
      case 'error':
        results.errors.push(result);
        break;
    }
  }

  // Generate summary report
  console.log('\n' + '='.repeat(60));
  console.log('📊 SUMMARY REPORT');
  console.log('='.repeat(60));
  console.log(`Total files scanned: ${JSON_FILES.length}`);
  console.log(`✅ Clean files (no /uploads/ URLs): ${results.clean.length}`);
  console.log(`📝 Files updated: ${results.updated.length}`);
  console.log(`⚠️  Files not found: ${results.notFound.length}`);
  console.log(`❌ Errors: ${results.errors.length}`);
  console.log(`🔗 Total /uploads/ URLs found: ${results.totalUrlsFound}`);

  if (results.updated.length > 0) {
    console.log('\n📝 Updated Files:');
    results.updated.forEach(item => {
      console.log(`   - ${item.file} (${item.urlsFound} URLs replaced)`);
    });
  }

  if (results.errors.length > 0) {
    console.log('\n❌ Errors:');
    results.errors.forEach(item => {
      console.log(`   - ${item.file}: ${item.error}`);
    });
  }

  if (results.totalUrlsFound > 0 && Object.keys(urlMappings).length === 0) {
    console.log('\n⚠️  NEXT STEPS:');
    console.log('Found /uploads/ URLs that need to be migrated to Cloudinary.');
    console.log('\nOption 1 (Recommended): Run full migration');
    console.log('   node scripts/migrateToCloudinary.js');
    console.log('\nOption 2: Upload images first, then update JSON');
    console.log('   node scripts/uploadImagesToCloudinary.js');
    console.log('   Then manually add URL mappings to this script and run again');
  }

  if (results.totalUrlsFound === 0) {
    console.log('\n✅ All JSON files are clean! No /uploads/ URLs found.');
    console.log('Your images are already using Cloudinary or external URLs.');
  }

  // Save detailed report
  const reportPath = path.join(__dirname, '../json-update-report.json');
  await fs.writeFile(reportPath, JSON.stringify(results, null, 2), 'utf8');
  console.log(`\n📄 Detailed report saved to: json-update-report.json`);
}

// Run the script
updateAllJsonFiles().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
