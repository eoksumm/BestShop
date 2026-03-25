document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("add-product-form");
  const imageInput = document.getElementById("productImage");
  const imagePreview = document.getElementById("image-preview");
  const submitBtn = document.getElementById("submit-btn");
  const submitText = document.getElementById("submit-text");
  const submitIcon = document.getElementById("submit-icon");

  if (submitBtn) {
    submitBtn.disabled = false;
  }

  if (imageInput) {
    imageInput.addEventListener("input", () => {
      const url = imageInput.value.trim();
      if (url) {
        imagePreview.src = url;
        imagePreview.style.display = "block";
      } else {
        imagePreview.src = "";
        imagePreview.style.display = "none";
      }
    });

    imagePreview.addEventListener("error", () => {
      imagePreview.src = "";
      imagePreview.style.display = "none";
    });
  }

  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get("id");

  if (productId) {
    document.title = "Edit Product - BestShop";
    document.querySelector("h2").textContent = "Edit Product";
    submitText.textContent = "Update Product";

    // Fetch existing product data
    fetch(`/api/products/${productId}`)
      .then(res => res.json())
      .then(data => {
        if (data.product) {
          document.getElementById("productName").value = data.product.name || "";
          document.getElementById("productDescription").value = data.product.description || "";
          document.getElementById("productPrice").value = data.product.price || "";
          document.getElementById("productStock").value = data.product.stock || "";
          document.getElementById("productCategory").value = data.product.category || "";
          
          if (data.product.image) {
            imageInput.value = data.product.image;
            imagePreview.src = data.product.image;
            imagePreview.style.display = "block";
          }
        }
      })
      .catch(err => {
        console.error("Failed to load product details", err);
        alert("Failed to load product for editing");
      });
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const name = document.getElementById("productName").value.trim();
      const description = document.getElementById("productDescription").value.trim();
      const priceRaw = document.getElementById("productPrice").value.trim().replace(/,/g, "");
      const stockRaw = document.getElementById("productStock").value;
      const category = document.getElementById("productCategory").value;
      const image = imageInput.value.trim();

      const parsedPrice = parseFloat(priceRaw);
      const parsedStock = parseInt(stockRaw, 10);

      if (!name || !description || isNaN(parsedPrice) || isNaN(parsedStock) || !category) {
        alert("Please fill in all required fields.");
        return;
      }

      submitBtn.disabled = true;
      submitIcon.className = "spinner-border spinner-border-sm me-2";
      submitText.textContent = "";

      try {
        let endpoint = "/api/products";
        let method = "POST";
        let successMessage = "Product added!";

        if (productId) {
          endpoint = `/api/products/${productId}`;
          method = "PUT";
          successMessage = "Product updated!";
        }

        const res = await fetch(endpoint, {
          method: method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            description,
            price: parsedPrice,
            stock: parsedStock,
            category,
            image
          })
        });

        if (!res.ok) throw new Error("Failed to save product");
        
        alert(successMessage);
        setTimeout(() => {
          window.location.href = "/products.html";
        }, 900);
      } catch (err) {
        alert(err.message);

        submitBtn.disabled = false;
        submitIcon.className = "bi bi-plus-circle me-2";
        submitText.textContent = "Add Product";
      }
    });
  }
});
