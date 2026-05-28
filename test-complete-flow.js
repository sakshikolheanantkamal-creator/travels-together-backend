const { sequelize } = require('./config/db');
const Contact = require('./models/Contact');

const testCompleteFlow = async () => {
  try {
    console.log('🧪 Testing Complete Contact Form Flow\n');
    console.log('=' .repeat(60));
    
    // Step 1: Check initial count
    const initialCount = await Contact.count();
    console.log(`\n📊 Initial contacts in database: ${initialCount}`);
    
    // Step 2: Simulate form submission by creating a contact directly
    console.log('\n📝 Creating new contact (simulating form submission)...');
    const newContact = await Contact.create({
      name: 'Real User Test',
      email: 'realuser@example.com',
      subject: 'Testing Complete Flow',
      message: 'This is a test to verify that contacts are properly saved to PostgreSQL database and emails are sent.',
      status: 'unread'
    });
    
    console.log('✅ Contact created successfully!');
    console.log(`   ID: ${newContact.id}`);
    console.log(`   Name: ${newContact.name}`);
    console.log(`   Email: ${newContact.email}`);
    console.log(`   Subject: ${newContact.subject}`);
    console.log(`   Status: ${newContact.status}`);
    console.log(`   Created At: ${newContact.createdAt}`);
    
    // Step 3: Verify it was saved
    const finalCount = await Contact.count();
    console.log(`\n📊 Final contacts in database: ${finalCount}`);
    console.log(`✅ New contacts added: ${finalCount - initialCount}`);
    
    // Step 4: Retrieve and display all contacts
    console.log('\n📋 All Contacts in Database:');
    console.log('=' .repeat(60));
    const allContacts = await Contact.findAll({
      order: [['createdAt', 'DESC']]
    });
    
    allContacts.forEach((contact, index) => {
      console.log(`\n${index + 1}. ${contact.name} (${contact.email})`);
      console.log(`   Subject: ${contact.subject}`);
      console.log(`   Status: ${contact.status}`);
      console.log(`   Created: ${contact.createdAt.toLocaleString()}`);
    });
    
    console.log('\n' + '=' .repeat(60));
    console.log('✅ Complete flow test successful!');
    console.log('\n📧 Note: Email sending happens asynchronously in the actual API.');
    console.log('   Check the backend server logs for email confirmation.');
    console.log('\n🎉 Database integration is working perfectly!');
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  }
};

testCompleteFlow();
