const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'public/uploads/monitoring';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `monitoring-${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, DOC/DOCX, JPG/PNG are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

const monitoringFileFields = [
  { name: 'sowUpload', maxCount: 1 },
  { name: 'rowUpload', maxCount: 1 },
  { name: 'iwpUpload', maxCount: 1 },
  { name: 'lpUpload', maxCount: 1 },
  { name: 'ttUpload', maxCount: 1 },
  { name: 'parUpload', maxCount: 1 },
  { name: 'crUpload', maxCount: 1 },
  { name: 'isgUpload', maxCount: 1 }
];

// module.exports = upload;

module.exports = {
  upload,
  monitoringFileFields
}