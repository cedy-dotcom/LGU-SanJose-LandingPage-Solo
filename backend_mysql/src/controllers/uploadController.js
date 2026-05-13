export const uploadFiles = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No files provided",
      });
    }

    // Filter only image files
    const imageFiles = req.files.filter((file) =>
      file.mimetype.startsWith("image/")
    );

    if (imageFiles.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Only image files are allowed",
      });
    }

    if (imageFiles.length > 5) {
      return res.status(400).json({
        success: false,
        message: "Maximum 5 photos allowed",
      });
    }

    // Get the paths of uploaded files
    const paths = imageFiles.map((file) => `/uploads/${file.filename}`);

    res.status(200).json({
      success: true,
      message: "Files uploaded successfully",
      paths: paths,
    });
  } catch (error) {
    console.error("Error uploading files:", error);
    res.status(500).json({
      success: false,
      message: "Failed to upload files",
      error: error.message,
    });
  }
};
