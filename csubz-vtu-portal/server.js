const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// CSUBZ Configuration
const CSUBZ_BASE_URL = 'https://csubz.com';
const API_KEY = 'ap_83c2ee17ca19e2c34e29a0f17cd5bd89'; // Your API Key

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// 1. Get Wallet Balance
app.get('/api/balance', async (req, res) => {
    try {
        const formData = new URLSearchParams();
        formData.append('api', API_KEY);

        const response = await axios.post(`${CSUBZ_BASE_URL}/api/balance/`, formData, {
            headers: {
                'Authorization': `Bearer ${API_KEY}`,
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch balance', details: error.message });
    }
});

// 2. Fetch Plans (Data or Cable TV)
app.get('/api/get-plans', async (req, res) => {
    try {
        const service = req.query.service || 'mtn_sme';
        const response = await axios.get(`${CSUBZ_BASE_URL}/api/plans?service=${service}`);
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch plans', details: error.message });
    }
});

// 3. Purchase Data / Airtime / Electricity
app.post('/api/pay', async (req, res) => {
    try {
        const { serviceID, plan, amount, phone, requestID } = req.body;

        const formData = new URLSearchParams();
        formData.append('serviceID', serviceID);
        formData.append('api', API_KEY);
        if (plan) formData.append('plan', plan);
        if (amount) formData.append('amount', amount);
        if (phone) formData.append('phone', phone);
        if (requestID) formData.append('requestID', requestID);

        const response = await axios.post(`${CSUBZ_BASE_URL}/api/pay/`, formData, {
            headers: {
                'Authorization': `Bearer ${API_KEY}`,
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Transaction failed', details: error.message });
    }
});

// 4. Generate Recharge PINs
app.post('/api/generate-pin', async (req, res) => {
    try {
        const { network, value, number } = req.body;

        const formData = new URLSearchParams();
        formData.append('network', network);
        formData.append('value', value);
        formData.append('number', number || "1");

        const response = await axios.post(`${CSUBZ_BASE_URL}/apiV2/generate/`, formData, {
            headers: {
                'Authorization': `Bearer ${API_KEY}`,
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });
        res.json(response.data);
    } catch (error) {
        res.status(500).json({ error: 'Failed to generate PIN', details: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});