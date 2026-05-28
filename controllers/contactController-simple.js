const fs = require('fs').promises;
const path = require('path');

const CONTACTS_FILE = path.join(__dirname, '../data/contacts.json');

// Ensure contacts file exists
const ensureContactsFile = async () => {
  try {
    await fs.access(CONTACTS_FILE);
  } catch {
    await fs.writeFile(CONTACTS_FILE, JSON.stringify([], null, 2));
  }
};

// Submit contact form - SIMPLIFIED VERSION WITHOUT EMAIL
const submitContact = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    console.log('📝 New contact form submission received');
    console.log('   Name:', name);
    console.log('   Email:', email);
    console.log('   Subject:', subject);

    // Validation
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email, and message are required' });
    }

    if (!email.includes('@')) {
      return res.status(400).json({ message: 'Invalid email address' });
    }

    await ensureContactsFile();

    // Read existing contacts
    const data = await fs.readFile(CONTACTS_FILE, 'utf8');
    const contacts = JSON.parse(data);

    // Create new contact entry
    const newContact = {
      id: Date.now().toString(),
      name,
      email,
      subject: subject || 'No subject',
      message,
      timestamp: new Date().toISOString(),
      status: 'unread'
    };

    // Add to contacts
    contacts.push(newContact);

    // Save to file
    await fs.writeFile(CONTACTS_FILE, JSON.stringify(contacts, null, 2));
    console.log('✅ Contact saved to database');

    // Return success
    res.status(200).json({ 
      message: 'Message sent successfully',
      contact: newContact
    });
  } catch (error) {
    console.error('❌ Error submitting contact:', error);
    res.status(500).json({ message: 'Failed to send message' });
  }
};

// Get all contacts (admin only)
const getContacts = async (req, res) => {
  try {
    await ensureContactsFile();
    const data = await fs.readFile(CONTACTS_FILE, 'utf8');
    const contacts = JSON.parse(data);
    res.json(contacts);
  } catch (error) {
    console.error('Error fetching contacts:', error);
    res.status(500).json({ message: 'Failed to fetch contacts' });
  }
};

// Delete contact (admin only)
const deleteContact = async (req, res) => {
  try {
    const { id } = req.params;
    await ensureContactsFile();
    
    const data = await fs.readFile(CONTACTS_FILE, 'utf8');
    const contacts = JSON.parse(data);
    
    const filteredContacts = contacts.filter(contact => contact.id !== id);
    
    if (filteredContacts.length === contacts.length) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    
    await fs.writeFile(CONTACTS_FILE, JSON.stringify(filteredContacts, null, 2));
    res.json({ message: 'Contact deleted successfully' });
  } catch (error) {
    console.error('Error deleting contact:', error);
    res.status(500).json({ message: 'Failed to delete contact' });
  }
};

// Update contact status (admin only)
const updateContactStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    await ensureContactsFile();
    const data = await fs.readFile(CONTACTS_FILE, 'utf8');
    const contacts = JSON.parse(data);
    
    const contactIndex = contacts.findIndex(contact => contact.id === id);
    
    if (contactIndex === -1) {
      return res.status(404).json({ message: 'Contact not found' });
    }
    
    contacts[contactIndex].status = status;
    
    await fs.writeFile(CONTACTS_FILE, JSON.stringify(contacts, null, 2));
    res.json({ message: 'Contact status updated', contact: contacts[contactIndex] });
  } catch (error) {
    console.error('Error updating contact status:', error);
    res.status(500).json({ message: 'Failed to update contact status' });
  }
};

module.exports = {
  submitContact,
  getContacts,
  deleteContact,
  updateContactStatus
};
