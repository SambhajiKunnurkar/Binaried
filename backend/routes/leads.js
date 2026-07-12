const express = require('express');
const Lead = require('../models/Lead');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// GET /api/leads - list all leads for the logged-in user
router.get('/', async (req, res) => {
  try {
    const leads = await Lead.find({ owner: req.userId }).sort({ createdAt: -1 });
    res.json(leads);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch leads', error: err.message });
  }
});

// GET /api/leads/:id - single lead
router.get('/:id', async (req, res) => {
  try {
    const lead = await Lead.findOne({ _id: req.params.id, owner: req.userId });
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    res.json(lead);
  } catch (err) {
    res.status(500).json({ message: 'Could not fetch lead', error: err.message });
  }
});

// POST /api/leads - create
router.post('/', async (req, res) => {
  try {
    const { name, company, email, phone, status, value, notes } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required' });

    const lead = await Lead.create({
      owner: req.userId,
      name,
      company,
      email,
      phone,
      status,
      value,
      notes
    });
    res.status(201).json(lead);
  } catch (err) {
    res.status(500).json({ message: 'Could not create lead', error: err.message });
  }
});

// PUT /api/leads/:id - update
router.put('/:id', async (req, res) => {
  try {
    const lead = await Lead.findOneAndUpdate(
      { _id: req.params.id, owner: req.userId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    res.json(lead);
  } catch (err) {
    res.status(500).json({ message: 'Could not update lead', error: err.message });
  }
});

// DELETE /api/leads/:id - delete
router.delete('/:id', async (req, res) => {
  try {
    const lead = await Lead.findOneAndDelete({ _id: req.params.id, owner: req.userId });
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    res.json({ message: 'Lead deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Could not delete lead', error: err.message });
  }
});

module.exports = router;
