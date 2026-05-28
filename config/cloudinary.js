const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure Cloudinary Storage for Multer
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'travels-together', // Folder name in Cloudinary
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'avif'],
    transformation: [{ quality: 'auto', fetch_format: 'auto' }] // Optimize images
  }
});

// File Filter
function checkFileType(file, cb) {
  const filetypes = /jpg|jpeg|png|webp|gif|svg|avif/;
  const extname = filetypes.test(file.originalname.toLowerCase().split('.').pop());
  const isImage = file.mimetype.startsWith('image/');

  if (extname || isImage) {
    return cb(null, true);
  } else {
    cb(new Error('Images only!'));
  }
}

// Create Multer Upload Instance
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: function (req, file, cb) {
    checkFileType(file, cb);
  }
});

module.exports = { cloudinary, upload };
