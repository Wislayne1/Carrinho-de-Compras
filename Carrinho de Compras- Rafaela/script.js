let cart = [];
let map;
let marker;

// Fetch products from FakeStore API
async function loadProducts() {
  const res = await fetch('https://fakestoreapi.com/products');
  const products = await res.json();

  const catalog = document.getElementById('catalog');
  catalog.innerHTML = '';

  products.forEach(prod => {
    const item = document.createElement('div');
    item.classList.add('product');
    item.innerHTML = `
      <img src="${prod.image}" alt="${prod.title}">
      <h3>${prod.title}</h3>
      <p>${prod.description.substring(0, 80)}...</p>
      <p><strong>$${prod.price.toFixed(2)}</strong></p>
      <button onclick="addToCart(${prod.id}, '${prod.title}', ${prod.price})">Add to Cart</button>
    `;
    catalog.appendChild(item);
  });
}

// Add product to cart
function addToCart(id, name, price) {
  cart.push({ id, name, price });
  updateCart();
}

// Update cart view
function updateCart() {
  const list = document.getElementById('cart-items');
  const totalEl = document.getElementById('total');
  const countEl = document.getElementById('cart-count');
  
  list.innerHTML = '';
  let total = 0;

  cart.forEach(item => {
    const li = document.createElement('li');
    li.textContent = `${item.name} - $${item.price.toFixed(2)}`;
    list.appendChild(li);
    total += item.price;
  });

  totalEl.textContent = `Total: $${total.toFixed(2)}`;
  countEl.textContent = `${cart.length} items`;
}

// Initialize Google Map
function initMap() {
  map = new google.maps.Map(document.getElementById("map"), {
    center: { lat: -15.7801, lng: -47.9292 },
    zoom: 5,
  });
}

// CEP / ZIP code lookup
document.getElementById('buscar-cep').addEventListener('click', async () => {
  const cep = document.getElementById('cep').value.replace(/\D/g, '');
  if (cep.length !== 8) {
    alert('Invalid ZIP code!');
    return;
  }

  const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
  const data = await res.json();

  if (data.erro) {
    document.getElementById('address').innerText = 'ZIP not found.';
    return;
  }

  document.getElementById('address').innerText =
    `${data.logradouro}, ${data.bairro}, ${data.localidade} - ${data.uf}`;

  // Show map only after address found
  document.getElementById('map-container').style.display = 'block';

  const address = `${data.logradouro}, ${data.localidade}, ${data.uf}`;
  showMap(address);
});

// Show address on Google Map
function showMap(address) {
  const geocoder = new google.maps.Geocoder();
  geocoder.geocode({ address }, (results, status) => {
    if (status === "OK") {
      map.setCenter(results[0].geometry.location);
      map.setZoom(14);
      if (marker) marker.setMap(null);
      marker = new google.maps.Marker({
        map,
        position: results[0].geometry.location,
      });
    } else {
      alert("Couldn't locate this address on the map.");
    }
  });
}

window.onload = loadProducts;

