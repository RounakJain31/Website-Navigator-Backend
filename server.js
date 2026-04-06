const express = require("express");
const cors = require("cors");
const multer = require("multer");
const XLSX = require("xlsx");
const path = require("path");
const fs = require("fs");

const app = express();
app.use(cors());

// Multer Storage Setup Code
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// Upload Route Code
app.post("/upload", upload.single("file"), (req, res) => {
  try {
    const filePath = req.file.path;

    // Read Excel file
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];

    const sheetData = XLSX.utils.sheet_to_json(
      workbook.Sheets[sheetName]
    );

    // Extract URLs (column must be 'URL')
    const urls = sheetData
      .map((row) => row["URL"])
      .filter((url) => url);

    // Delete file after processing (clean)
    fs.unlinkSync(filePath);

    res.json(urls);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start server Code
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
