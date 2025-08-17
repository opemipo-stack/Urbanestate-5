import multer from 'multer';
import path from 'path';

// Set the file storage options
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './uploads/');  // You can specify the folder for storing the files
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}_${file.originalname}`);  // Generate a unique name for the file
  },
});

// Set file filter options (optional)
const fileFilter = (req, file, cb) => {
  const fileTypes = /jpeg|jpg|png|gif/;
  const extname = fileTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = fileTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb('Error: Only images are allowed!');
  }
};

const upload = multer({ storage: storage, fileFilter: fileFilter });

export default upload;
