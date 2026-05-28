const express = require('express');
const cors = require('cors');
require('dotenv').config();
const path = require('path');
const { errorHandler, logger } = require('./middleware');
const { connectDB } = require('./config/db');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to PostgreSQL
connectDB();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(logger);

// Static folders
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Import Routes
const guideRoutes = require('./routes/guides');
const blogRoutes = require('./routes/blogs');
const itineraryRoutes = require('./routes/itineraries');
const statsRoutes = require('./routes/stats');
const galleryRoutes = require('./routes/gallery');
const videoRoutes = require('./routes/videos');
const collaborationRoutes = require('./routes/collaborations');
const newsletterRoutes = require('./routes/newsletter');
const postAdmitRoutes = require('./routes/postAdmit');
const authRoutes = require('./routes/auth');
const aboutRoutes = require('./routes/about');
const homepageRoutes = require('./routes/homepage');
const uploadRoutes = require('./routes/upload');
const mediaRoutes = require('./routes/media');
const footerRoutes = require('./routes/footer');
const contactRoutes = require('./routes/contact');

// Use Routes
app.use('/api/auth', authRoutes);
app.use('/api/about', aboutRoutes);
app.use('/api/homepage', homepageRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/footer', footerRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/guides', guideRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/itineraries', itineraryRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/collaborations', collaborationRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/post-admit', postAdmitRoutes);
app.use('/api/contact', contactRoutes);

app.get('/', (req, res) => {
  res.send('Travellers Together API is running...');
});

// Error Handler Middleware
app.use(errorHandler);

// Server is running...
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
