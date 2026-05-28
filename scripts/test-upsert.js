const { connectDB, sequelize } = require('./config/db');
const Blog = require('./models/Blog');

(async () => {
  try {
    await connectDB();
    console.log('Testing create...');
    const b1 = await Blog.create({ title: 'Test', slug: 'test-slug' });
    console.log('Created:', b1.id);
    
    console.log('Testing upsert with no ID but same slug...');
    try {
      await Blog.upsert({ title: 'Test Modern', slug: 'test-slug' });
      console.log('Upsert succeeded.');
    } catch(e) {
      console.log('Upsert NO ID Error:', e.name, e.message);
    }
    
    console.log('Testing upsert WITH ID...');
    try {
      await Blog.upsert({ id: b1.id, title: 'Test Modern', slug: 'test-slug-new' });
      console.log('Upsert WITH ID succeeded.');
    } catch(e) {
      console.log('Upsert WITH ID Error:', e.name, e.message);
    }
    
    await Blog.destroy({ truncate: true, restartIdentity: true });
    
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
