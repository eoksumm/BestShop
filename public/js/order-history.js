document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("order-lookup-form");
  const emailInput = document.getElementById("lookup-email");
  const loading = document.getElementById("orders-loading");
  const emptyState = document.getElementById("orders-empty");
  const listState = document.getElementById("orders-list");
  const countHeading = document.getElementById("orders-count-heading");
  const ordersContainer = document.getElementById("orders-container");

  function orderRef(order) {
    return order.paymentReference || order._id.slice(-8);
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = emailInput.value.trim();
      if (!email) return;

      loading.style.display = "block";
      emptyState.style.display = "none";
      listState.style.display = "none";
      ordersContainer.innerHTML = "";

      try {
        const data = await fetch(`/api/orders?email=${encodeURIComponent(email)}`).then((r) => r.json());
        const orders = data.orders || [];

        if (orders.length === 0) {
          emptyState.style.display = "block";
        } else {
          countHeading.textContent = `Found ${orders.length} order(s)`;

          orders.forEach((order, i) => {
            const card = document.createElement("div");
            card.className = "card mb-3";

            const isCompleted = order.paymentStatus === "completed";
            const badgeClass = isCompleted ? "bg-success" : "bg-warning";
            const badgeText = isCompleted ? "Paid" : "Pending";

            const formattedTotal = formatPrice(order.totalAmount);
            const formattedDate = formatDate(order.createdAt);

            const itemsHtml = order.items.map((item) => {
              const pPrice = formatPrice(item.price);
              const subtotal = formatPrice(item.price * item.quantity);
              return `
                <tr>
                  <td>${item.name}</td>
                  <td class="text-center">${item.quantity}</td>
                  <td class="text-end">${pPrice}</td>
                  <td class="text-end">${subtotal}</td>
                </tr>
              `;
            }).join("");

            card.innerHTML = `
              <div class="card-header d-flex justify-content-between align-items-center" style="cursor:pointer" data-bs-toggle="collapse" data-bs-target="#order-${i}">
                <div>
                  <strong>Order #${orderRef(order)}</strong>
                  <small class="text-muted ms-2">${formattedDate}</small>
                </div>
                <div>
                  <span class="badge ${badgeClass}">${badgeText}</span>
                  <span class="fw-bold ms-2">${formattedTotal}</span>
                  <i class="bi bi-chevron-down ms-2"></i>
                </div>
              </div>
              <div id="order-${i}" class="collapse">
                <div class="card-body">
                  <table class="table table-sm">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th class="text-center">Qty</th>
                        <th class="text-end">Price</th>
                        <th class="text-end">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${itemsHtml}
                    </tbody>
                  </table>
                  <div class="mt-2"><small class="text-muted"><strong>Billed to:</strong> ${order.customerEmail}</small></div>
                </div>
              </div>
            `;
            ordersContainer.appendChild(card);
          });

          listState.style.display = "block";
        }
      } catch (err) {
        alert("Error loading orders.");
        emptyState.style.display = "block";
      } finally {
        loading.style.display = "none";
      }
    });
  }
});
