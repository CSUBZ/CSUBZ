document.addEventListener('DOMContentLoaded', () => {
  fetchBalance();
  loadPlans('mtn_sme');
});

// Helper to update log screen
function logResponse(data) {
  document.getElementById('responseLog').textContent = JSON.stringify(data, null, 2);
}

// 1. Fetch Account Balance
async function fetchBalance() {
  try {
    const res = await fetch('/api/balance');
    const data = await res.json();
    if (data && (data.balance !== undefined && data.balance !== null)) {
      document.getElementById('balanceDisplay').textContent = `₦${data.balance}`;
    } else if (data && data.data && data.data.balance !== undefined) {
      // some APIs nest result under data
      document.getElementById('balanceDisplay').textContent = `₦${data.data.balance}`;
    } else {
      document.getElementById('balanceDisplay').textContent = 'Error loading balance';
      logResponse(data);
    }
  } catch (err) {
    document.getElementById('balanceDisplay').textContent = 'Failed to connect';
    logResponse({ error: 'Fetch balance failed', details: err.message });
  }
}

// 2. Fetch Plans Dynamically
async function loadPlans(service) {
  const planSelect = document.getElementById('plan');
  planSelect.innerHTML = '<option>Loading plans...</option>';

  try {
    const res = await fetch(`/api/get-plans?service=${encodeURIComponent(service)}`);
    const data = await res.json();

    planSelect.innerHTML = '';
    const plans = data.plans || data.data || [];
    if (plans && plans.length > 0) {
      plans.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p.value || p.id || p.planCode || '';
        opt.textContent = `${p.displayName || p.name || p.title || opt.value} ${p.price ? `(₦${p.price})` : ''}`;
        planSelect.appendChild(opt);
      });
    } else {
      planSelect.innerHTML = '<option value="">No plans found</option>';
      logResponse(data);
    }
  } catch (err) {
    planSelect.innerHTML = '<option value="">Failed to load plans</option>';
    logResponse({ error: 'Load plans failed', details: err.message });
  }
}

// 3. Dynamic Form Handler
function handleServiceChange() {
  const service = document.getElementById('serviceID').value;
  const planContainer = document.getElementById('planContainer');
  const amountContainer = document.getElementById('amountContainer');

  if (service === 'mtn_sme') {
    planContainer.style.display = 'block';
    amountContainer.style.display = 'none';
    loadPlans('mtn_sme');
  } else {
    planContainer.style.display = 'none';
    amountContainer.style.display = 'block';
  }
}

// 4. Handle Payment Submission
document.getElementById('purchaseForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const serviceID = document.getElementById('serviceID').value;
  const phone = document.getElementById('phone').value.trim();
  const plan = serviceID === 'mtn_sme' ? document.getElementById('plan').value : undefined;
  const amount = serviceID !== 'mtn_sme' ? document.getElementById('amount').value : undefined;

  if (!serviceID || !phone) {
    logResponse({ error: 'serviceID and phone are required' });
    return;
  }

  const payload = {
    serviceID,
    phone,
    plan,
    amount,
    requestID: 'REQ_' + Date.now() // Unique request ID
  };

  logResponse({ message: 'Processing payment...' });

  try {
    const res = await fetch('/api/pay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    logResponse(data);
    fetchBalance(); // Refresh balance after purchase
  } catch (err) {
    logResponse({ error: 'Request failed', details: err.message });
  }
});

// 5. Handle PIN Generation Submission
document.getElementById('pinForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const payload = {
    network: document.getElementById('pinNetwork').value,
    value: document.getElementById('pinValue').value,
    number: document.getElementById('pinQuantity').value
  };

  if (!payload.network || !payload.value) {
    logResponse({ error: 'network and value are required' });
    return;
  }

  logResponse({ message: 'Generating PINs...' });

  try {
    const res = await fetch('/api/generate-pin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    logResponse(data);
    fetchBalance();
  } catch (err) {
    logResponse({ error: 'Request failed', details: err.message });
  }
});
