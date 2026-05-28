const fs = require('fs').promises;
const path = require('path');

// JSON data files to backup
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
 * Create backup of a single JSON file
 */
async function backupJsonFile(jsonFile) {
  const filePath = path.join(__dirname, '..', jsonFile);
  
  try {
    // Check if file exists
    await fs.access(filePath);
    
    // Read file content
    const content = await fs.readFile(filePath, 'utf8');
    
    // Create backup with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    const backupPath = filePath.replace('.json', `.backup-${timestamp}.json`);
    
    // Write backup
    await fs.writeFile(backupPath, content, 'utf8');
    
    // Get file size
    const stats = await fs.stat(filePath);
    const sizeKB = (stats.size / 1024).toFixed(2);
    
    console.log(`✅ ${jsonFile} → ${path.basename(backupPath)} (${sizeKB} KB)`);
    
    return { 
      file: jsonFile, 
      status: 'success', 
      backup: path.basename(backupPath),
      size: sizeKB 
    };
    
  } catch (error) {
    if (error.code === 'ENOENT') {
      console.log(`⚠️  ${jsonFile} - File not found`);
      return { file: jsonFile, status: 'not_found' };
    } else {
      console.error(`❌ ${jsonFile} - Error: ${error.message}`);
      return { file: jsonFile, status: 'error', error: error.message };
    }
  }
}

/**
 * Main backup function
 */
async function backupAllJsonFiles() {
  console.log('💾 Creating Backups of All JSON Files...\n');
  console.log('Timestamp:', new Date().toLocaleString());
  console.log('='.repeat(60) + '\n');

  const results = {
    success: [],
    notFound: [],
    errors: [],
    timestamp: new Date().toISOString()
  };

  // Process each JSON file
  for (const jsonFile of JSON_FILES) {
    const result = await backupJsonFile(jsonFile);
    
    switch (result.status) {
      case 'success':
        results.success.push(result);
        break;
      case 'not_found':
        results.notFound.push(result);
        break;
      case 'error':
        results.errors.push(result);
        break;
    }
  }

  // Generate summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 BACKUP SUMMARY');
  console.log('='.repeat(60));
  console.log(`Total files processed: ${JSON_FILES.length}`);
  console.log(`✅ Successfully backed up: ${results.success.length}`);
  console.log(`⚠️  Files not found: ${results.notFound.length}`);
  console.log(`❌ Errors: ${results.errors.length}`);

  if (results.success.length > 0) {
    const totalSize = results.success.reduce((sum, item) => sum + parseFloat(item.size), 0);
    console.log(`📦 Total backup size: ${totalSize.toFixed(2)} KB`);
  }

  if (results.notFound.length > 0) {
    console.log('\n⚠️  Files Not Found:');
    results.notFound.forEach(item => {
      console.log(`   - ${item.file}`);
    });
  }

  if (results.errors.length > 0) {
    console.log('\n❌ Errors:');
    results.errors.forEach(item => {
      console.log(`   - ${item.file}: ${item.error}`);
    });
  }

  // Save backup report
  const reportPath = path.join(__dirname, '../backup-report.json');
  await fs.writeFile(reportPath, JSON.stringify(results, null, 2), 'utf8');
  console.log(`\n📄 Backup report saved to: backup-report.json`);

  console.log('\n✅ Backup complete!');
  console.log('\n💡 To restore a backup:');
  console.log('   cp data/filename.backup-TIMESTAMP.json data/filename.json');
}

// Run the script
backupAllJsonFiles().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
