const multer = require('multer');
const { upload, monitoringFileFields } = require('../middlewares/uploadConfig');

const handleMonitoringUploads = (req, res, next) => {
  // Use the actual multer middleware here
  const uploadMiddleware = upload.fields(monitoringFileFields);

  uploadMiddleware(req, res, (err) => {
    if (err) {
      return handleUploadError(err, res);
    }
    next();
  });
};

const handleUploadError = (err, res) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size too large. Maximum 5MB allowed.'
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files uploaded.'
      });
    }
  }

  if (err.message.includes('Invalid file type')) {
    return res.status(400).json({
      success: false,
      message: 'Invalid file type. Only PDF, DOC/DOCX, JPG/PNG are allowed.'
    });
  }

  return res.status(400).json({
    success: false,
    message: 'File upload failed',
    error: err.message
  });
};

module.exports = {
  handleMonitoringUploads
};
