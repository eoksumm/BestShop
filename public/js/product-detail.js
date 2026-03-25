document.addEventListener("DOMContentLoaded", async () => {
  const loadingSpinner = document.getElementById("loading-spinner");
  const errorMessage = document.getElementById("error-message");
  const productContent = document.getElementById("product-content");

  const id = new URLSearchParams(window.location.search).get("id");
  if (!id) {
    errorMessage.textContent = "No product ID provided.";
    errorMessage.style.display = "block";
    loadingSpinner.style.display = "none";
    return;
  }

  let product = null;
  let qty = 1;

  try {
    const data = await fetch(`/api/products/${id}`).then((r) => r.json());
    product = data.product || null;

    if (!product) {
      errorMessage.textContent = "Product not found.";
      errorMessage.style.display = "block";
      loadingSpinner.style.display = "none";
      return;
    }

    document.title = `${product.name} - BestShop`;

    document.getElementById("breadcrumb-product-name").textContent = product.name;
    document.getElementById("product-image").src = product.image;
    document.getElementById("product-image").alt = product.name;
    document.getElementById("product-category").textContent = product.category;
    document.getElementById("product-title").textContent = product.name;
    document.getElementById("product-price").textContent = formatPrice(product.price);
    document.getElementById("product-description").textContent = product.description;

    const stockStatus = document.getElementById("product-stock-status");
    if (product.stock > 0) {
      stockStatus.className = "text-success";
      stockStatus.textContent = `In Stock (${product.stock} available)`;

      const cartContainer = document.getElementById("add-to-cart-container");
      cartContainer.style.setProperty("display", "flex", "important");

      const qtyInput = document.getElementById("qty-input");
      qtyInput.max = product.stock;

      document.getElementById("qty-dec").addEventListener("click", () => {
        if (qty > 1) {
          qty--;
          qtyInput.value = qty;
        }
      });

      document.getElementById("qty-inc").addEventListener("click", () => {
        if (qty < product.stock) {
          qty++;
          qtyInput.value = qty;
        }
      });

      qtyInput.addEventListener("change", (e) => {
        let val = parseInt(e.target.value, 10);
        if (isNaN(val) || val < 1) val = 1;
        if (val > product.stock) val = product.stock;
        qty = val;
        qtyInput.value = qty;
      });

      document.getElementById("add-to-cart-btn").addEventListener("click", () => {
        addToCart(product, qty);
      });
    } else {
      stockStatus.className = "text-danger";
      stockStatus.textContent = "Out of Stock";
    }

    loadingSpinner.style.display = "none";
    productContent.style.display = "block";

  } catch (err) {
    errorMessage.textContent = "Could not load product details.";
    errorMessage.style.display = "block";
    loadingSpinner.style.display = "none";
  }
});
