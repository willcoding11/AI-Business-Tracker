const express = require('express');
const multer = require('multer');
const { parse } = require('csv-parse/sync');

const router = express.Router();

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  }
});

router.post('/', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const csvContent = req.file.buffer.toString('utf-8');

    // Parse CSV
    const records = parse(csvContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true
    });

    // Extract business names from first column or 'name'/'business' column
    let businesses = [];

    if (records.length > 0) {
      const firstRecord = records[0];
      const columns = Object.keys(firstRecord);

      // Try to find a name column
      const nameColumn = columns.find(col =>
        col.toLowerCase().includes('name') ||
        col.toLowerCase().includes('business') ||
        col.toLowerCase().includes('company')
      ) || columns[0];

      businesses = records
        .map(record => record[nameColumn])
        .filter(name => name && name.trim() !== '');
    }

    res.json({
      businesses,
      count: businesses.length
    });
  } catch (error) {
    console.error('CSV parsing error:', error);
    res.status(500).json({ error: 'Failed to parse CSV file' });
  }
});

module.exports = router;
