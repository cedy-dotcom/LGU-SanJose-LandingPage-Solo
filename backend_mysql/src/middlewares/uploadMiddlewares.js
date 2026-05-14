import multer from "multer";
import fs from "fs";
import path from "path";

// Folder path
const uploadsDir = path.join(process.cwd(), "src/uploads");

// Create folder if it doesn't exist
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir); // save in src/uploads
  },
  filename: (req, file, cb) => {
    // Replace spaces with underscores
    const safeName = file.originalname.replace(/\s+/g, "_");
    cb(null, Date.now() + "-" + safeName);
  }
});

const multerInstance = multer({
  storage: storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 10MB max
});

export const upload = {
  single: (fieldName) => multerInstance.single(fieldName),
  array: (fieldName, maxCount) => multerInstance.array(fieldName, maxCount),
  // For handling multiple photos with other form fields
  photosAndFields: () => multerInstance.any(),
};