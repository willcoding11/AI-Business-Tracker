const express = require('express');
const { researchBusiness } = require('../services/anthropic');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { businessName } = req.body;

    if (!businessName) {
      return res.status(400).json({ error: 'Business name is required' });
    }

    const research = await researchBusiness(businessName);
    res.json(research);
  } catch (error) {
    console.error('Research error:', error);
    res.status(500).json({ error: 'Failed to research business' });
  }
});

module.exports = router;
