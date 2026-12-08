const menu = {
  coffee: [
    { name:'Isha Signature Latte', detail:'Espresso · steamed milk · caramel', price:220, icon:'☕', label:'THE HOUSE FAVOURITE', tone:'latte' },
    { name:'Hazelnut Cold Brew', detail:'Slow steeped · toasted hazelnut', price:240, icon:'🧋', label:'SLOW & SMOOTH', tone:'coldbrew' },
    { name:'Spanish Flat White', detail:'Rich espresso · silky sweet milk', price:210, icon:'🥛', label:'A LITTLE INDULGENCE', tone:'flatwhite' }
  ],
  bites: [
    { name:'Garden Pesto Toast', detail:'Sourdough · pesto · seasonal greens', price:260, icon:'🥑', label:'GARDEN FRESH', tone:'toast' },
    { name:'Classic Croissant', detail:'Buttery · flaky · baked this morning', price:180, icon:'🥐', label:'BAKED WITH LOVE', tone:'croissant' },
    { name:'Isha Breakfast Bowl', detail:'Egg · avocado · herby greens', price:320, icon:'🥗', label:'A BRIGHT START', tone:'bowl' }
  ],
  sweet: [
    { name:'Dark Chocolate Tart', detail:'Deep cocoa · ganache · sea salt', price:230, icon:'🍫', label:'A LITTLE DECADENT', tone:'tart' },
    { name:'Berry Cheesecake', detail:'Creamy · berry compote · buttery crumb', price:250, icon:'🍰', label:'SOMETHING LOVELY', tone:'berry' },
    { name:'Basque Burnt Cheesecake', detail:'Caramelised top · soft centre', price:270, icon:'🍰', label:'THE CROWD FAVOURITE', tone:'basque' }
  ]
};

const API_BASE = String(window.ISHA_API_BASE || '').replace(/\/$/, '');
const grid = document.querySelector('#menuGrid');
const toast = document.querySelector('#toast');
let toastTimer;
function showToast(message, error = false) {
  toast.textContent = message;
  toast.classList.toggle('error', error);
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 4200);
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
}
function renderMenu(category) {
  grid.innerHTML = menu[category].map((item, index) => `
    <article class="menu-card">
      <div class="menu-visual ${item.tone}"><span class="menu-label">${item.label}</span><span class="menu-emoji" aria-hidden="true">${item.icon}</span><span class="visual-orbit"></span></div>
      <div class="menu-info"><div><h3>${item.name}</h3><p>${item.detail}</p></div><div class="menu-buy"><span class="price">₹${item.price}</span><button class="add-btn" aria-label="Choose ${item.name}" data-name="${item.name}" data-price="${item.price}">+</button></div></div>
    </article>`).join('');
}
renderMenu('coffee');

document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => {
  document.querySelector('.tab.active')?.classList.remove('active');
  document.querySelector('.tab[aria-selected="true"]')?.setAttribute('aria-selected', 'false');
  tab.classList.add('active');
  tab.setAttribute('aria-selected', 'true');
  renderMenu(tab.dataset.category);
}));
grid.addEventListener('click', event => {
  const button = event.target.closest('.add-btn');
  if (!button) return;
  document.querySelector('#orderItem').value = button.dataset.name;
  document.querySelector('#order').scrollIntoView({ behavior:'smooth' });
  showToast(`${button.dataset.name} — lovely choice! Add your name to send the request.`);
});

const navToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
navToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});
navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  navLinks.classList.remove('open');
  navToggle.setAttribute('aria-expanded', 'false');
}));

async function postJSON(path, payload) {
  const response = await fetch(`${API_BASE}/api/${path}`, {
    method:'POST', headers:{ 'Content-Type':'application/json', 'Accept':'application/json' },
    body:JSON.stringify(payload)
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || 'We could not send that just now. Please try again.');
  return result;
}

document.querySelector('#orderForm').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const payload = {
    customerName:form.elements.name.value.trim(),
    item:form.elements.item.value,
    quantity:Number(form.elements.quantity.value)
  };
  button.disabled = true;
  try {
    const result = await postJSON('orders', payload);
    showToast(`Order request ${result.order.id} received! We’ll have it ready at the café.`);
    form.reset();
    form.elements.quantity.value = 1;
  } catch (error) {
    showToast(error.message.includes('Failed to fetch') ? 'Ordering is not connected yet. Please try again when the café backend is online.' : error.message, true);
  } finally { button.disabled = false; }
});

document.querySelector('#membershipForm').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    const result = await postJSON('memberships', { name:form.elements.name.value.trim(), email:form.elements.email.value.trim() });
    showToast(result.created ? `Welcome to the Isha Circle, ${escapeHTML(result.member.name)}!` : 'You’re already part of the Isha Circle — welcome back!');
    form.reset();
  } catch (error) {
    showToast(error.message.includes('Failed to fetch') ? 'Membership signup is not connected yet. Please try again when the café backend is online.' : error.message, true);
  } finally { button.disabled = false; }
});
