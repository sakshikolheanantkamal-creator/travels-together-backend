const { sequelize } = require('./config/db');
const Contact = require('./models/Contact');

const verifyDatabase = async () => {
  try {
    console.log('🔍 Verifying database setup...\n');
    
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connection successful');
    
    // Check if Contact table exists
    const tableExists = await sequelize.getQueryInterface().showAllTables();
    console.log('📋 Tables in database:', tableExists);
    
    // Get all contacts
    const contacts = await Contact.findAll();
    console.log(`\n📊 Total contacts in database: ${contacts.length}`);
    
    if (contacts.length > 0) {
      console.log('\n📝 Contact records:');
      contacts.forEach((contact, index) => {
        console.log(`\n${index + 1}. Contact ID: ${contact.id}`);
        console.log(`   Name: ${contact.name}`);
        console.log(`   Email: ${contact.email}`);
        console.log(`   Subject: ${contact.subject}`);
        console.log(`   Status: ${contact.status}`);
        console.log(`   Created: ${contact.createdAt}`);
      });
    } else {
      console.log('   No contacts found in database yet.');
    }
    
    console.log('\n✅ Database verification complete!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

verifyDatabase();
