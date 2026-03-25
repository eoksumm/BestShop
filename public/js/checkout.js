document.addEventListener("DOMContentLoaded", () => {
  const checkoutSuccess = document.getElementById("checkout-success");
  const successOrderId = document.getElementById("success-order-id");
  const checkoutEmpty = document.getElementById("checkout-empty");
  const checkoutContent = document.getElementById("checkout-content");
  const checkoutCanceled = document.getElementById("checkout-canceled");
  const cartItemsBody = document.getElementById("cart-items-body");
  const cartTotalDisplays = [document.getElementById("cart-total-display"), document.getElementById("payment-total-display")];
  const emailInput = document.getElementById("checkout-email");
  const stripeCheckoutBtn = document.getElementById("stripe-checkout-btn");

  let cart = getCart();

  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get("success") === "true") {
    clearCart();
    cart = [];
    checkoutContent.style.display = "none";
    checkoutEmpty.style.display = "none";
    successOrderId.textContent = "Processed via Stripe";
    checkoutSuccess.style.display = "block";
    return;
  }

  if (urlParams.get("canceled") === "true") {
    checkoutCanceled.style.display = "block";
  }

  function renderCart() {
    if (cart.length === 0) {
      checkoutContent.style.display = "none";
      checkoutEmpty.style.display = "block";
      return;
    }

    checkoutEmpty.style.display = "none";
    checkoutContent.style.display = "block";

    let total = 0;
    cartItemsBody.innerHTML = "";

    cart.forEach(item => {
      const sub = item.price * item.quantity;
      total += sub;

      const pPrice = formatPrice(item.price);
      const subtotal = formatPrice(sub);

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${item.name}</td>
        <td class="text-center">${pPrice}</td>
        <td class="text-center">${item.quantity}</td>
        <td class="text-end">${subtotal}</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-danger remove-item-btn" data-id="${item._id}">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      `;
      cartItemsBody.appendChild(tr);
    });

    document.querySelectorAll(".remove-item-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = e.currentTarget.getAttribute("data-id");
        removeFromCart(id);
        cart = getCart();
        renderCart();
      });
    });

    const formatT = formatPrice(total);
    cartTotalDisplays.forEach(el => {
      if(el) {
        if(el.id === "cart-total-display") el.textContent = `Total: ${formatT}`;
        else el.textContent = formatT;
      }
    });
  }

  renderCart();

  if (stripeCheckoutBtn) {
    stripeCheckoutBtn.addEventListener("click", async () => {
      const email = emailInput.value.trim();
      if (!email || !email.includes('@')) {
        alert("Please enter a valid email.");
        return;
      }

      stripeCheckoutBtn.disabled = true;
      stripeCheckoutBtn.textContent = "Processing...";

      localStorage.setItem('checkout_email', email);

      try {
        const res = await fetch("/api/stripe/create-checkout-session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cartItems: cart, customerEmail: email })
        });

        const data = await res.json();
        if (data.url) {
          window.location.href = data.url;
        } else {
          throw new Error("Failed to create checkout session.");
        }
      } catch (err) {
        alert(err.message);
        stripeCheckoutBtn.disabled = false;
        stripeCheckoutBtn.textContent = "Checkout";
      }
    });
  }
});
