require('dotenv').config();
const { sequelize } = require('../config/db');
const Blog = require('../models/Blog');

const cleanBlogContent = async () => {
  try {
    console.log('🔄 Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Database connected\n');

    // Fetch all blogs
    const blogs = await Blog.findAll();
    console.log(`📚 Found ${blogs.length} blog articles\n`);

    for (const blog of blogs) {
      console.log(`\n📝 Processing: ${blog.title}`);
      console.log('   Original content length:', blog.content?.length || 0);

      if (!blog.content) {
        console.log('   ⚠️  No content to clean');
        continue;
      }

      let cleanedContent = blog.content;

      // Remove HTML tags and convert to plain text with markdown-style formatting
      
      // Convert <h2>Text</h2> to ## Text
      cleanedContent = cleanedContent.replace(/<h2>(.*?)<\/h2>/gi, '\n## $1\n');
      
      // Convert <h3>Text</h3> to ### Text
      cleanedContent = cleanedContent.replace(/<h3>(.*?)<\/h3>/gi, '\n### $1\n');
      
      // Convert <h4>Text</h4> to ### Text (treat as subheading)
      cleanedContent = cleanedContent.replace(/<h4>(.*?)<\/h4>/gi, '\n### $1\n');
      
      // Convert <li>Text</li> to - Text
      cleanedContent = cleanedContent.replace(/<li>(.*?)<\/li>/gi, '- $1\n');
      
      // Remove <ul> and </ul> tags
      cleanedContent = cleanedContent.replace(/<\/?ul>/gi, '\n');
      
      // Remove <ol> and </ol> tags
      cleanedContent = cleanedContent.replace(/<\/?ol>/gi, '\n');
      
      // Remove <p> and </p> tags (paragraphs will be auto-detected)
      cleanedContent = cleanedContent.replace(/<p>/gi, '\n');
      cleanedContent = cleanedContent.replace(/<\/p>/gi, '\n');
      
      // Remove <strong> and </strong> tags
      cleanedContent = cleanedContent.replace(/<\/?strong>/gi, '');
      
      // Remove <em> and </em> tags
      cleanedContent = cleanedContent.replace(/<\/?em>/gi, '');
      
      // Remove <br> and <br/> tags
      cleanedContent = cleanedContent.replace(/<br\s*\/?>/gi, '\n');
      
      // Remove any remaining HTML tags
      cleanedContent = cleanedContent.replace(/<[^>]+>/g, '');
      
      // Clean up excessive whitespace
      cleanedContent = cleanedContent.replace(/\n{3,}/g, '\n\n'); // Max 2 consecutive newlines
      cleanedContent = cleanedContent.trim();

      console.log('   Cleaned content length:', cleanedContent.length);
      console.log('   Preview (first 200 chars):', cleanedContent.substring(0, 200) + '...');

      // Update the blog
      await blog.update({ content: cleanedContent });
      console.log('   ✅ Updated successfully');
    }

    console.log('\n\n✅ All blog content cleaned successfully!');
    console.log('\n📋 Summary:');
    console.log(`   Total blogs processed: ${blogs.length}`);
    console.log('\n💡 Next steps:');
    console.log('   1. Refresh your admin dashboard');
    console.log('   2. Content will now use simple markdown-style formatting');
    console.log('   3. Use ## for headings, ### for subheadings, - for bullets');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await sequelize.close();
    console.log('\n🔌 Database connection closed');
  }
};

cleanBlogContent();
