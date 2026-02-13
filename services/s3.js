const fs = require('fs');
const path = require('path');

// Mock S3 service using local file system
const uploadFile = async (directory, filename, body) => {
  return new Promise((resolve, reject) => {
    try {
      const uploadDir = path.join(__dirname, '../uploads', directory);
      
      // Create directory if it doesn't exist
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      
      const filePath = path.join(uploadDir, filename);
      fs.writeFileSync(filePath, body);
      
      resolve({
        Location: `/uploads/${directory}/${filename}`,
        Key: `${directory}/${filename}`,
        Bucket: 'local-storage'
      });
    } catch (error) {
      reject(error);
    }
  });
};

const downloadFile = async (directory, filename) => {
  return new Promise((resolve, reject) => {
    try {
      const filePath = path.join(__dirname, '../uploads', directory, filename);
      
      if (!fs.existsSync(filePath)) {
        reject(new Error('File not found'));
        return;
      }
      
      const data = fs.readFileSync(filePath);
      resolve({ Body: data });
    } catch (error) {
      reject(error);
    }
  });
};

const deleteFile = async (directory, filename) => {
  return new Promise((resolve, reject) => {
    try {
      const filePath = path.join(__dirname, '../uploads', directory, filename);
      
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      
      resolve({ success: true });
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = {
  uploadFile,
  downloadFile,
  deleteFile
};