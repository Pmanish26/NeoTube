const multer = require("multer");
const path = require("path");
const os = require("os");

// Files are temporarily buffered to the OS tmp dir, then streamed to Cloudinary and removed.
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, os.tmpdir()),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB max for video files
});

module.exports = { upload };
