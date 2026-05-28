require('dotenv').config();
const { sequelize } = require('../config/db');

// Import all models
const Admin = require('../models/Admin');
const Blog = require('../models/Blog');
const Contact = require('../models/Contact');
const Guide = require('../models/Guide');
const Itinerary = require('../models/Itinerary');
const Lead = require('../models/Lead');
const Newsletter = require('../models/Newsletter');

/**
 * Sync all database tables
 */
async function syncDatabase() {
  try {
    console.log('🔄 Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Database connected successfully\n');

    console.log('📋 Database Information:');
    console.log(`   Database: ${process.env.DB_NAME}`);
    console.log(`   Host: ${process.env.DB_HOST}`);
    console.log(`   Port: ${process.env.DB_PORT}`);
    console.log(`   User: ${process.env.DB_USER}\n`);

    console.log('🔨 Syncing all tables...\n');

    // Sync all models (creates tables if they don't exist)
    await sequelize.sync({ alter: false });

    console.log('✅ All tables synced successfully!\n');

    // List all tables
    const [tables] = await sequelize.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      ORDER BY table_name;
    `);

    console.log('📊 Database Tables:');
    tables.forEach((table, index) => {
      console.log(`   ${index + 1}. ${table.table_name}`);
    });

    // Check record counts
    console.log('\n📈 Record Counts:');
    
    const adminCount = await Admin.count();
    console.log(`   Admins: ${adminCount}`);
    
    const blogCount = await Blog.count();
    console.log(`   Blogs: ${blogCount}`);
    
    const contactCount = await Contact.count();
    console.log(`   Contacts: ${contactCount}`);
    
    const guideCount = await Guide.count();
    console.log(`   Guides: ${guideCount}`);
    
    const itineraryCount = await Itinerary.count();
    console.log(`   Itineraries: ${itineraryCount}`);
    
    const leadCount = await Lead.count();
    console.log(`   Leads (Guide Enquiries): ${leadCount}`);
    
    const newsletterCount = await Newsletter.count();
    console.log(`   Newsletter Subscribers: ${newsletterCount}`);

    console.log('\n✅ Database sync complete!');
    console.log('\n📍 Next Steps:');
    console.log('   1. Start backend: npm run dev');
    console.log('   2. Start frontend: cd frontend && npm run dev');
    console.log('   3. Access admin dashboard: http://localhost:5174/dashboard');

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('\n💡 Troubleshooting:');
    console.error('   1. Check .env file for correct database credentials');
    console.error('   2. Ensure PostgreSQL is running');
    console.error('   3. Verify database exists: ' + process.env.DB_NAME);
    console.error('   4. Check user permissions');
  } finally {
    await sequelize.close();
    console.log('\n🔌 Database connection closed');
  }
}

// Run the script
syncDatabase();
