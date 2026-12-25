const express = require("express");
const router = express.Router();
const cloudinary = require("cloudinary").v2;

const { protect } = require("../middleware/auth");
const Branch = require("../models/Branch");

const UPLOAD_PRESET = "bg_preset";
// The picture and background of a tree, named after the tree.
const TREE_IMAGE = /^vraksh\/(.+)-(?:profile|bg)$/;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const cloudinaryHandler = async (req, res, next) => {
  try {
    const { public_id, upload_preset } = req.body;

    const [, treeName] =
      (typeof public_id === "string" && public_id.match(TREE_IMAGE)) || [];
    if (!treeName || upload_preset !== UPLOAD_PRESET) {
      return res
        .status(400)
        .json({ success: false, message: "This upload is not allowed" });
    }

    // Uploading to a name again replaces the image, so it must be the user's own
    // tree, or a name nobody has yet: the picture comes before the tree is made.
    const takenByOther = await Branch.exists({
      name: treeName,
      userId: { $ne: req.user._id },
    });
    if (takenByOther) {
      return res
        .status(403)
        .json({ success: false, message: "This tree belongs to someone else" });
    }

    const timestamp = Math.floor(Date.now() / 1000);

    const signature = cloudinary.utils.api_sign_request(
      {
        timestamp,
        upload_preset,
        public_id,
      },
      process.env.CLOUDINARY_API_SECRET,
    );

    res.status(200).json({
      signature,
      timestamp,
      apiKey: process.env.CLOUDINARY_API_KEY,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    });
  } catch (error) {
    next(error);
  }
};

router.post("/cloudinary-signature", protect, cloudinaryHandler);

module.exports = router;
