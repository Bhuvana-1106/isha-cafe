const menu = {
  coffee: [
    { name:'Isha Signature Latte', detail:'Espresso · milk · caramel', price:'₹220', icon:'☕' },
    { name:'Hazelnut Cold Brew', detail:'Slow steeped · hazelnut', price:'₹240', icon:'🥤' },
    { name:'Spanish Flat White', detail:'Espresso · condensed milk', price:'₹210', icon:'☕' }
  ],
  bites: [
    { name:'Garden Pesto Toast', detail:'Sourdough · pesto · vegetables', price:'₹260', icon:'🥪' },
    { name:'Classic Croissant', detail:'Buttery · flaky · baked daily', price:'₹180', icon:'🥐' },
    { name:'Isha Breakfast Bowl', detail:'Egg · avocado · sourdough', price:'₹320', icon:'🥗' }
  ],
  sweet: [
    { name:'Dark Chocolate Tart', detail:'Cocoa · ganache · sea salt', price:'₹230', icon:'🍫' },
    { name:'Berry Cheesecake', detail:'Cream cheese · berry compote', price:'₹250', icon:'🍰' },
    { name:'Basque Burnt Cheesecake', detail:'Caramelised · creamy centre', price:'₹270', icon:'🍰' }
  ]
};

const grid = document.querySelector('#menuGrid');

function renderMenu(category) {
  grid.innerHTML = menu[category].map((item, index) => `
    <article class="menu-card">
      <button class="add-btn" aria-label="Add ${item.name} to order" data-name="${item.name}">+</button>
      <div class="menu-visual"><span>${item.icon}</span></div>
      <div class="menu-info">
        <div><h3>${item.name}</h3><p>${item.detail}</p></div>
        <span class="price">${item.price}</span>
      </div>
    </article>
  `).join('');
}

renderMenu('coffee');

document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelector('.tab.active').classList.remove('active');
    tab.classList.add('active');
    renderMenu(tab.dataset.category);
  });
});

grid.addEventListener('click', event => {
  if (!event.target.matches('.add-btn')) return;
  document.querySelector('#orderItem').value = event.target.dataset.name;
  document.querySelector('#order').scrollIntoView({ behavior:'smooth' });
});

const toggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
toggle.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  navLinks.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}));

const form = document.querySelector('#orderForm');
const toast = document.querySelector('#toast');
form.addEventListener('submit', event => {
  event.preventEvent;
  event.preventDefault();
  const name = document.querySelector('#customerName').value.trim();
  const item = document.querySelector('#orderItem').value;
  if (!name || !item) return;
  toast.textContent = `Thanks, ${name}! ${item} was added to your order.`;
  toast.classList.add('show');
  form.reset();
  setTimeout(() => toast.classList.remove('show'), 3200);
});
