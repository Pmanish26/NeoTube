const fs = require("fs");
const cloudinary = require("../config/cloudinary");

const uploadToCloudinary = async (localPath, resourceType = "video") => {
  try {
    const result = await cloudinary.uploader.upload(localPath, {
      resource_type: resourceType,
      folder: resourceType === "video" ? "neotube/videos" : "neotube/images",
    });
    fs.unlinkSync(localPath);
    return result;
  } catch (error) {
    if (fs.existsSync(localPath)) fs.unlinkSync(localPath);
    throw error;
  }
};

const deleteFromCloudinary = async (publicId, resourceType = "video") => {
  return cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
};

module.exports = { uploadToCloudinary, deleteFromCloudinary };
