const featuredEl = document.getElementById('featured-products');
if (featuredEl) {
  let products = [];
  
  async function fetchFeatured() {
    try {
      const res = await fetch('/api/products').then((r) => r.json());
      products = (res.products || []).slice(0, 4);
      renderFeatured();
    } catch (error) {
      featuredEl.innerHTML = '<div class="col-12 text-center text-danger py-4">Failed to load products.</div>';
    }
  }

  function renderFeatured() {
    if (products.length === 0) {
      featuredEl.innerHTML = '<div class="col-12 text-center py-4"><h5 class="text-muted">No featured products found</h5></div>';
      return;
    }

    featuredEl.innerHTML = products.map((p, index) => `
      <div class="col-sm-6 col-lg-3 mb-4">
        <div class="card product-card h-100">
          <a href="/product-detail.html?id=${p._id}">
            <img src="${p.image}" class="card-img-top" alt="${p.name}" onerror="this.src='https://png.pngtree.com/png-vector/20221125/ourmid/pngtree-no-image-available-icon-flatvector-illustration-thumbnail-graphic-illustration-vector-png-image_40966590.jpg'">
          </a>
          <div class="card-body d-flex flex-column">
            <span class="badge bg-secondary mb-2 align-self-start">${p.category}</span>
            <h5 class="card-title">
              <a class="text-decoration-none text-dark" href="/product-detail.html?id=${p._id}">${p.name}</a>
            </h5>
            <p class="card-text text-muted small flex-grow-1 mb-3">${(p.description || '').slice(0, 80)}...</p>
            <div class="d-flex justify-content-between align-items-center mt-auto">
              <span class="price-text">${formatPrice(p.price)}</span>
              <button class="btn btn-sm btn-outline-primary featured-add-cart" data-index="${index}">
                <i class="bi bi-cart-plus"></i> Add
              </button>
            </div>
          </div>
        </div>
      </div>
    `).join('');

    featuredEl.querySelectorAll('.featured-add-cart').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const index = e.target.closest('button').dataset.index;
        addToCart(products[index], 1);
      });
    });
  }

  fetchFeatured();
}

const productsAppEl = document.getElementById('products-app');
if (productsAppEl) {
  const container = document.getElementById('products-container');
  const searchInput = document.getElementById('search-input');
  const searchBtn = document.getElementById('search-btn');
  const categoryButtons = document.getElementById('category-buttons');
  const sortSelect = document.getElementById('sort-select');
  
  const categories = ['', 'Audio', 'Computers', 'Phones', 'Accessories', 'Other'];
  let productsList = [];
  let selectedCategory = new URLSearchParams(window.location.search).get('category') || '';
  
  function renderCategories() {
    if (!categoryButtons) return;
    categoryButtons.innerHTML = categories.map(cat => `
      <button class="btn btn-sm cat-btn ${selectedCategory === cat ? 'btn-primary' : 'btn-outline-secondary'}" data-cat="${cat}">
        ${cat || 'All'}
      </button>
    `).join('');

    categoryButtons.querySelectorAll('.cat-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const cat = e.target.dataset.cat;
        selectedCategory = cat;
        
        renderCategories();
        await fetchProductsList();
      });
    });
  }

  async function fetchProductsList() {
    if (container) {
      container.innerHTML = '<div class="col-12 text-center py-4"><div class="spinner-border text-primary"></div></div>';
    }
    
    try {
      let url = '/api/products?';
      const search = searchInput ? searchInput.value.trim() : '';
      if (search) url += `search=${encodeURIComponent(search)}&`;
      if (selectedCategory) url += `category=${encodeURIComponent(selectedCategory)}&`;
      
      const data = await fetch(url).then(r => r.json());
      productsList = data.products || [];
      sortProductsList();
      renderProductsList();
    } catch (error) {
      if (container) {
        container.innerHTML = '<div class="col-12 text-center text-danger py-4">Failed to load products.</div>';
      }
    }
  }

  function renderProductsList() {
    if (!container) return;
    
    if (productsList.length === 0) {
      container.innerHTML = '<div class="col-12 text-center py-5"><h5 class="text-muted">No products found</h5></div>';
      return;
    }

    container.innerHTML = productsList.map((p, index) => `
      <div class="col-sm-6 col-lg-4 col-xl-3 mb-4">
        <div class="card product-card h-100">
          <a href="/product-detail.html?id=${p._id}">
            <img src="${p.image}" class="card-img-top" alt="${p.name}" onerror="this.src='https://png.pngtree.com/png-vector/20221125/ourmid/pngtree-no-image-available-icon-flatvector-illustration-thumbnail-graphic-illustration-vector-png-image_40966590.jpg'">
          </a>
          <div class="card-body d-flex flex-column">
            <span class="badge bg-secondary mb-2 align-self-start">${p.category}</span>
            <h5 class="card-title">
              <a class="text-decoration-none text-dark" href="/product-detail.html?id=${p._id}">${p.name}</a>
            </h5>
            <p class="card-text text-muted small flex-grow-1 mb-3">${(p.description || '').slice(0, 80)}...</p>
            <div class="d-flex justify-content-between align-items-center mt-auto">
              <span class="price-text">${formatPrice(p.price)}</span>
              <div class="d-flex flex-wrap gap-1 justify-content-end">
                <button class="btn btn-sm btn-outline-secondary edit-btn" data-index="${index}">Edit</button>
                ${p.stock > 0 
                  ? `<button class="btn btn-sm btn-outline-primary add-cart" data-index="${index}"><i class="bi bi-cart-plus"></i> Add</button>`
                  : `<button class="btn btn-sm btn-secondary" disabled>Out of Stock</button>`
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    `).join('');

    container.querySelectorAll('.add-cart').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const index = e.target.closest('button').dataset.index;
        addToCart(productsList[index], 1);
      });
    });

    let editModalObj = null;
    const modalElement = document.getElementById('editProductModal');
    if (modalElement && typeof bootstrap !== 'undefined') {
      editModalObj = new bootstrap.Modal(modalElement);
    }

    container.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const index = e.target.closest('button').dataset.index;
        const product = productsList[index];
        
        document.getElementById('editProductId').value = product._id;
        document.getElementById('editProductName').value = product.name || '';
        document.getElementById('editProductDescription').value = product.description || '';
        document.getElementById('editProductPrice').value = product.price || '';
        document.getElementById('editProductCategory').value = product.category || 'Other';
        document.getElementById('editProductStock').value = product.stock || 0;
        document.getElementById('editProductImage').value = product.image || '';

        if (editModalObj) {
          editModalObj.show();
        }
      });
    });
  }

  // Handle Save inside modal
  const saveEditBtn = document.getElementById('save-edit-btn');
  if (saveEditBtn) {
    saveEditBtn.addEventListener('click', async () => {
      const id = document.getElementById('editProductId').value;
      const updatedProduct = {
        name: document.getElementById('editProductName').value.trim(),
        description: document.getElementById('editProductDescription').value.trim(),
        price: parseFloat(document.getElementById('editProductPrice').value),
        category: document.getElementById('editProductCategory').value,
        stock: parseInt(document.getElementById('editProductStock').value, 10),
        image: document.getElementById('editProductImage').value.trim()
      };

      try {
        const res = await fetch(`/api/products/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedProduct)
        });

        if (res.ok) {
          alert('Product updated successfully!');
          const modalElement = document.getElementById('editProductModal');
          const editModalObj = bootstrap.Modal.getInstance(modalElement);
          if (editModalObj) editModalObj.hide();
          fetchProductsList();
        } else {
          alert('Failed to update product.');
        }
      } catch (error) {
        alert('Error updating product.');
      }
    });
  }

  // Handle Delete inside modal
  const deleteProductBtn = document.getElementById('delete-product-btn');
  if (deleteProductBtn) {
    deleteProductBtn.addEventListener('click', async () => {
      const id = document.getElementById('editProductId').value;
      if (confirm('Are you sure you want to delete this product?')) {
        try {
          const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
          if (res.ok) {
            alert('Product deleted successfully');
            const modalElement = document.getElementById('editProductModal');
            const editModalObj = bootstrap.Modal.getInstance(modalElement);
            if (editModalObj) editModalObj.hide();
            fetchProductsList();
          } else {
            alert('Failed to delete product');
          }
        } catch (error) {
          alert('Error deleting product');
        }
      }
    });
  }

  if (searchBtn) {
    searchBtn.addEventListener('click', fetchProductsList);
  }
  
  if (searchInput) {
    searchInput.addEventListener('keyup', (e) => {
      if (e.key === 'Enter') {
        fetchProductsList();
      }
    });
  }

  function sortProductsList() {
    if (!sortSelect) return;
    const sortVal = sortSelect.value;
    if (sortVal === 'price-asc') {
      productsList.sort((a, b) => a.price - b.price);
    } else if (sortVal === 'price-desc') {
      productsList.sort((a, b) => b.price - a.price);
    } else if (sortVal === 'name-asc') {
      productsList.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortVal === 'name-desc') {
      productsList.sort((a, b) => b.name.localeCompare(a.name));
    }
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      sortProductsList();
      renderProductsList();
    });
  }

  renderCategories();
  fetchProductsList();
}
