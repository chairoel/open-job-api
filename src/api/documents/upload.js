const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { nanoid } = require('nanoid');
const InvariantError = require('../../exceptions/InvariantError');

const uploadDirectory = path.resolve(__dirname, '../../../uploads');
const maxFileSize = 5 * 1024 * 1024;

const storage = multer.diskStorage({
  destination(req, file, cb) {
    fs.mkdirSync(uploadDirectory, { recursive: true });
    cb(null, uploadDirectory);
  },
  filename(req, file, cb) {
    cb(null, `${nanoid(16)}.pdf`);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype !== 'application/pdf') {
    cb(new InvariantError('File is required. Hanya berkas PDF yang diterima'));
    return;
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: maxFileSize,
  },
});

const storedFilePath = (filename) => path.join(uploadDirectory, path.basename(filename));

module.exports = {
  upload,
  uploadDirectory,
  storedFilePath,
};
