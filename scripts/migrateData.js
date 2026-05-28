const fs = require('fs');
const path = require('path');
const { sequelize } = require('../config/db');
const Admin = require('../models/Admin');
const Blog = require('../models/Blog');
const Guide = require('../models/Guide');
const Itinerary = require('../models/Itinerary');
const Newsletter = require('../models/Newsletter');
const Content = require('../models/Content');
const Lead = require('../models/Lead');

const dataDir = path.join(__dirname, '../data');

async function migrate() {
  try {
    console.log('Starting migration...');
    await sequelize.authenticate();
    console.log('Connected to database.');

    // Sync models (ensure tables exist)
    await sequelize.sync({ alter: true });
    console.log('Models synchronized.');

    // 1. Migrate Admin
    const adminPath = path.join(dataDir, 'admin.json');
    if (fs.existsSync(adminPath)) {
      const adminData = JSON.parse(fs.readFileSync(adminPath, 'utf8'));
      await Admin.upsert(adminData);
      console.log('Admin migrated.');
    }

    // 2. Migrate Blogs
    const blogsPath = path.join(dataDir, 'blogs.json');
    if (fs.existsSync(blogsPath)) {
      const blogsData = JSON.parse(fs.readFileSync(blogsPath, 'utf8'));
      for (const blog of blogsData) {
        await Blog.upsert(blog);
      }
      console.log('Blogs migrated.');
    }

    // 3. Migrate Guides
    const guidesPath = path.join(dataDir, 'guides.json');
    if (fs.existsSync(guidesPath)) {
      const guidesData = JSON.parse(fs.readFileSync(guidesPath, 'utf8'));
      for (const guide of guidesData) {
        await Guide.upsert(guide);
      }
      console.log('Guides migrated.');
    }

    // 4. Migrate Itineraries
    const itinerariesPath = path.join(dataDir, 'itineraries.json');
    if (fs.existsSync(itinerariesPath)) {
      const itinerariesData = JSON.parse(fs.readFileSync(itinerariesPath, 'utf8'));
      for (const itinerary of itinerariesData) {
        await Itinerary.upsert(itinerary);
      }
      console.log('Itineraries migrated.');
    }

    // 5. Migrate Newsletter
    const newsletterPath = path.join(dataDir, 'newsletter.json');
    if (fs.existsSync(newsletterPath)) {
      const newsletterData = JSON.parse(fs.readFileSync(newsletterPath, 'utf8'));
      if (Array.isArray(newsletterData)) {
        for (const entry of newsletterData) {
          await Newsletter.upsert(entry);
        }
      }
      console.log('Newsletter migrated.');
    }

    // 6. Migrate Leads (post-admit.json)
    const leadsPath = path.join(dataDir, 'post-admit.json');
    if (fs.existsSync(leadsPath)) {
      const leadsData = JSON.parse(fs.readFileSync(leadsPath, 'utf8'));
      for (const lead of leadsData) {
        await Lead.create(lead);
      }
      console.log('Leads migrated.');
    }

    // 7. Migrate Content (all other JSON files)
    const contentFiles = [
      'about.json',
      'collaborations.json',
      'footer.json',
      'gallery.json',
      'homepage.json',
      'media.json',
      'stats.json',
      'videos.json'
    ];

    for (const file of contentFiles) {
      const filePath = path.join(dataDir, file);
      if (fs.existsSync(filePath)) {
        const key = file.replace('.json', '');
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        await Content.upsert({ key, data });
        console.log(`Content [${key}] migrated.`);
      }
    }

    console.log('Migration completed successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
