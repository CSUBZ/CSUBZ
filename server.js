const express = require('express');
const axios = require('axios');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// CSUBZ Configuration (from env)
const CSUBZ_BASE_URL = process.env.CSUBZ_BASE_URL || 'https://csubz.com';
const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  console.error('ERROR: API_KEY is not set. Copy .env.example to .env and set API_KEY.');
  process.exit(1);
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Helper to create URLSearchParams with API key
function createBaseForm(params = {}) {
  const form = new URLSearchParams();
  form.append('api', API_KEY);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null) form.append(k, String(v));
  }
  return form;
}

// 1. Get Wallet Balance
app.get('/api/balance', async (req, res) => {
  try {
    const form = createBaseForm();
    const response = await axios.post(`${CSUBZ_BASE_URL}/api/balance/`, form, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
    res.json(response.data);
  } catch (error) {
    console.error('Balance error:', error?.response?.data || error.message);
    res.status(500).json({ error: 'Failed to fetch balance', details: error?.response?.data || error.message });
  }
});

// 2. Fetch Plans (Data or Cable TV)
app.get('/api/get-plans', async (req, res) => {
  try {
    const service = req.query.service || 'mtn_sme';
    // Some APIs expect the api param in query; include both to be safe
    const response = await axios.get(`${CSUBZ_BASE_URL}/api/plans`, {
      params: { service, api: API_KEY }
    });
    res.json(response.data);
  } catch (error) {
    console.error('Get plans error:', error?.response?.data || error.message);
    res.status(500).json({ error: 'Failed to fetch plans', details: error?.response?.data || error.message });
  }
});

// 3. Purchase Data / Airtime / Electricity
app.post('/api/pay', async (req, res) => {
  try {
    const { serviceID, plan, amount, phone, requestID } = req.body;
    if (!serviceID || !phone) {
      return res.status(400).json({ error: 'serviceID and phone are required' });
    }

    const form = createBaseForm({ serviceID, plan, amount, phone, requestID });
    const response = await axios.post(`${CSUBZ_BASE_URL}/api/pay/`, form, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
    res.json(response.data);
  } catch (error) {
    console.error('Pay error:', error?.response?.data || error.message);
    res.status(500).json({ error: 'Transaction failed', details: error?.response?.data || error.message });
  }
});

// 4. Generate Recharge PINs
app.post('/api/generate-pin', async (req, res) => {
  try {
    const { network, value, number } = req.body;
    if (!network || !value) {
      return res.status(400).json({ error: 'network and value are required' });
    }

    const form = createBaseForm({ network, value, number: number || 1 });
    const response = await axios.post(`${CSUBZ_BASE_URL}/apiV2/generate/`, form, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
    res.json(response.data);
  } catch (error) {
    console.error('Generate PIN error:', error?.response?.data || error.message);
    res.status(500).json({ error: 'Failed to generate PIN', details: error?.response?.data || error.message });
  }
});

// Serve index.html for root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
