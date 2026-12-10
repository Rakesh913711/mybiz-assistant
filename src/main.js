import './style.css';

const defaultState = {
  businessName: 'My Shop / ನನ್ನ ಅಂಗಡಿ',
  mode: 'Both',
  items: [
    { id: 1, name: 'LED Bulb 9W / ಎಲ್‌ಇಡಿ ಬಲ್ಬ್', type: 'Product', price: 120, stock: 25 },
    { id: 2, name: 'General Service / ಸಾಮಾನ್ಯ ಸೇವೆ', type: 'Service', price: 300, stock: '-' }
  ],
  draftCustomer: '',
  draftPhone: '',
  bill: [],
  sales: []
};

let state = { ...defaultState, ...(JSON.parse(localStorage.getItem('mybiz_v1')) || {}) };

function saveState() {
  localStorage.setItem('mybiz_v1', JSON.stringify(state));
  render();
}

function buildQuotationText() {
  const cust = state.draftCustomer.trim() || 'Customer';
  const total = state.bill.reduce((sum, b) => sum + b.price * b.qty, 0);
  const lines = state.bill.map((b, idx) => `${idx + 1}. ${b.name} x${b.qty} = ₹${b.price * b.qty}`);

  return [
    `*${state.businessName}*`,
    `Quotation / ಅಂದಾಜು ಪಟ್ಟಿ`,
    `Customer: ${cust}`,
    `------------------------`,
    ...lines,
    `------------------------`,
    `*ಒಟ್ಟು ಮೊತ್ತ / Total: ₹${total}*`,
    `Thank you / ಧನ್ಯವಾದಗಳು!`
  ].join('\n');
}

function render() {
  const totalRevenue = state.sales.reduce((sum, s) => sum + s.total, 0);
  const billTotal = state.bill.reduce((sum, b) => sum + b.price * b.qty, 0);

  document.querySelector('#app').innerHTML = `
    <div class="container">
      <header>
        <div>
          <h1>MyBiz Assistant — ವ್ಯಾಪಾರ ಸಹಾಯಕ</h1>
          <p>All-Purpose Small Business Management (v1.1)</p>
        </div>
        <div class="biz-bar">
          <input id="bizNameInput" value="${state.businessName}" placeholder="Business Name" />
          <select id="bizModeSelect">
            <option value="Both" ${state.mode === 'Both' ? 'selected' : ''}>Product + Service</option>
            <option value="Product" ${state.mode === 'Product' ? 'selected' : ''}>Product Only</option>
            <option value="Service" ${state.mode === 'Service' ? 'selected' : ''}>Service Only</option>
          </select>
        </div>
      </header>

      <div class="stats">
        <div class="stat-card">
          <span>ಒಟ್ಟು ಐಟಂಗಳು / Total Items</span>
          <h2>${state.items.length}</h2>
        </div>
        <div class="stat-card">
          <span>ಇಂದಿನ ಬಿಲ್‌ಗಳು / Bills Created</span>
          <h2>${state.sales.length}</h2>
        </div>
        <div class="stat-card">
          <span>ಒಟ್ಟು ವ್ಯಾಪಾರ / Total Sales</span>
          <h2>₹${totalRevenue}</h2>
        </div>
      </div>

      <div class="grid">
        <!-- 1. Add Product / Service -->
        <div class="card">
          <h3>1. Add Product / Service (ಸೇರಿಸಿ)</h3>
          <form id="itemForm" class="form-row">
            <input id="itemName" placeholder="ಹೆಸರು / Item Name (e.g., Wire Coil)" required />
            <select id="itemType">
              ${state.mode !== 'Service' ? '<option value="Product">Product (ವಸ್ತು)</option>' : ''}
              ${state.mode !== 'Product' ? '<option value="Service">Service (ಸೇವೆ)</option>' : ''}
            </select>
            <input id="itemPrice" type="number" placeholder="ಬೆಲೆ / Price (₹)" required min="1" />
            <input id="itemStock" type="number" placeholder="ಸ್ಟಾಕ್ / Stock Qty (Product ಮಾತ್ರ)" min="0" />
            <button type="submit">+ Add to List</button>
          </form>

          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Type</th>
                <th>Price</th>
                <th>Stock</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${state.items.map(item => `
                <tr>
                  <td>${item.name}</td>
                  <td><span class="badge">${item.type}</span></td>
                  <td>₹${item.price}</td>
                  <td>${item.stock}</td>
                  <td>
                    <button class="danger" data-del="${item.id}">X</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- 2. Instant Quotation / Bill Maker -->
        <div class="card">
          <h3>2. Quick Bill / Quotation (ಬಿಲ್ ತಯಾರಿಸಿ)</h3>
          <form id="billForm" class="form-row">
            <input id="custName" value="${state.draftCustomer}" placeholder="ಗ್ರಾಹಕರ ಹೆಸರು / Customer Name" />
            <input id="custPhone" type="tel" value="${state.draftPhone}" placeholder="WhatsApp ನಂಬರ್ / Phone (10 digits)" />
            <select id="billItemSelect" required>
              ${state.items.map(i => `<option value="${i.id}">${i.name} - ₹${i.price}</option>`).join('')}
            </select>
            <input id="billQty" type="number" value="1" min="1" placeholder="Quantity" required />
            <button type="submit">+ Add to Bill</button>
          </form>

          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              ${state.bill.map(b => `
                <tr>
                  <td>${b.name}</td>
                  <td>${b.qty}</td>
                  <td>₹${b.price * b.qty}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="total-box">
            <span>ಒಟ್ಟು ಮೊತ್ತ / Total:</span>
            <span>₹${billTotal}</span>
          </div>

          ${state.bill.length > 0 ? `
            <div class="btn-row">
              <button id="whatsappBtn" class="whatsapp" type="button">WhatsApp Share</button>
              <button id="printBtn" class="secondary" type="button">Print / PDF</button>
            </div>
            <button id="saveSaleBtn" class="success" type="button">Complete Sale & Save Bill</button>
          ` : ''}

          <h3 style="margin-top: 22px;">3. Recent Sales (ಇತ್ತೀಚಿನ ವ್ಯಾಪಾರ)</h3>
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Phone</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${state.sales.slice().reverse().map(s => `
                <tr>
                  <td>${s.customer}</td>
                  <td>${s.phone || '-'}</td>
                  <td>₹${s.total}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  document.getElementById('bizNameInput').addEventListener('change', (e) => {
    state.businessName = e.target.value;
    saveState();
  });

  document.getElementById('bizModeSelect').addEventListener('change', (e) => {
    state.mode = e.target.value;
    saveState();
  });

  document.getElementById('custName').addEventListener('input', (e) => {
    state.draftCustomer = e.target.value;
    localStorage.setItem('mybiz_v1', JSON.stringify(state));
  });

  document.getElementById('custPhone').addEventListener('input', (e) => {
    state.draftPhone = e.target.value;
    localStorage.setItem('mybiz_v1', JSON.stringify(state));
  });

  document.getElementById('itemForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('itemName').value.trim();
    const type = document.getElementById('itemType').value;
    const price = Number(document.getElementById('itemPrice').value);
    const stockVal = document.getElementById('itemStock').value;
    const stock = type === 'Service' ? '-' : Number(stockVal || 0);

    state.items.push({ id: Date.now(), name, type, price, stock });
    saveState();
  });

  document.querySelectorAll('[data-del]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.getAttribute('data-del'));
      state.items = state.items.filter(i => i.id !== id);
      saveState();
    });
  });

  document.getElementById('billForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const itemId = Number(document.getElementById('billItemSelect').value);
    const qty = Number(document.getElementById('billQty').value);
    const selected = state.items.find(i => i.id === itemId);
    if (!selected) return;

    state.bill.push({ id: selected.id, name: selected.name, price: selected.price, qty });
    saveState();
  });

  const whatsappBtn = document.getElementById('whatsappBtn');
  if (whatsappBtn) {
    whatsappBtn.addEventListener('click', () => {
      const text = encodeURIComponent(buildQuotationText());
      const digits = state.draftPhone.replace(/\D/g, '');
      const phoneParam = digits.length === 10 ? `91${digits}` : digits;
      const url = phoneParam ? `https://wa.me/${phoneParam}?text=${text}` : `https://wa.me/?text=${text}`;
      window.open(url, '_blank');
    });
  }

  const printBtn = document.getElementById('printBtn');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  const saveSaleBtn = document.getElementById('saveSaleBtn');
  if (saveSaleBtn) {
    saveSaleBtn.addEventListener('click', () => {
      const customer = state.draftCustomer.trim() || 'Walk-in Customer';
      const phone = state.draftPhone.trim();
      const total = state.bill.reduce((sum, b) => sum + b.price * b.qty, 0);
      const count = state.bill.reduce((sum, b) => sum + b.qty, 0);

      state.bill.forEach(b => {
        const prod = state.items.find(i => i.id === b.id);
        if (prod && prod.type === 'Product' && typeof prod.stock === 'number') {
          prod.stock = Math.max(0, prod.stock - b.qty);
        }
      });

      state.sales.push({ customer, phone, count, total, time: new Date().toLocaleTimeString() });
      state.bill = [];
      state.draftCustomer = '';
      state.draftPhone = '';
      saveState();
    });
  }
}

render();