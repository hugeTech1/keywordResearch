const express = require('express');
const Resource = require('../models/Resource');
const router = express.Router();

// Add a new resource
router.post('/', async (req, res) => {
  try {
    const resource = await Resource.create(req.body);
    res.json({ message: "✅ Resource added", resource });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all resources
router.get('/', async (req, res) => {
  try {
    const resources = await Resource.find();
    res.json(resources);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
