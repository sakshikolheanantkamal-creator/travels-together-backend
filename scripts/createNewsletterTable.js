require('dotenv').config();
const { sequelize } = require('../config/db');
const Newsletter = require('../models/Newsletter');

/**
 * Create Newsletter table in database
 */
async function createNewsletterTable() {
  try {
    console.log('🔄 Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Database connected successfully\n');

    console.log('📋 Checking Newsletter table...');
    
    // Check if table exists
    const [results] = await sequelize.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'Newsletters'
      );
    `);
    
    const tableExists = results[0].exists;
    
    if (tableExists) {
      console.log('✅ Newsletter table already exists');
      
      // Show current subscribers
      const subscribers = await Newsletter.findAll();
      console.log(`📊 Current subscribers: ${subscribers.length}`);
      
      if (subscribers.length > 0) {
        console.log('\n📧 Subscriber List:');
        subscribers.forEach((sub, index) => {
          console.log(`   ${index + 1}. ${sub.email} (Subscribed: ${new Date(sub.createdAt).toLocaleString()})`);
        });
      }
    } else {
      console.log('⚠️  Newsletter table does not exist');
      console.log('🔨 Creating Newsletter table...');
      
      // Create table
      await Newsletter.sync({ force: false });
      
      console.log('✅ Newsletter table created successfully!');
      console.log('\n📋 Table Structure:');
      console.log('   - id (INTEGER, PRIMARY KEY, AUTO INCREMENT)');
      console.log('   - email (STRING, UNIQUE, NOT NULL)');
      console.log('   - timestamp (DATE, DEFAULT NOW)');
      console.log('   - createdAt (DATE, AUTO)');
      console.log('   - updatedAt (DATE, AUTO)');
    }

    console.log('\n✅ Newsletter table is ready!');
    console.log('\n📍 Next Steps:');
    console.log('   1. Start your backend: npm run dev');
    console.log('   2. Go to admin dashboard: http://localhost:5174/dashboard');
    console.log('   3. Click "Newsletter" in sidebar');
    console.log('   4. View all subscribers');

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('\n💡 Troubleshooting:');
    console.error('   1. Check database connection in .env');
    console.error('   2. Ensure PostgreSQL is running');
    console.error('   3. Verify database credentials');
  } finally {
    await sequelize.close();
    console.log('\n🔌 Database connection closed');
  }
}

// Run the script
createNewsletterTable();
