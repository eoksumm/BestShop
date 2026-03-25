const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.createCheckoutSession = async (req, res) => {
  try {
    const { cartItems, customerEmail } = req.body;

    const line_items = cartItems.map((item) => {
      return {
        price_data: {
          currency: 'usd',
          product_data: {
            name: item.name,
          },
          unit_amount: Math.round(item.price * 100),
        },
        quantity: item.quantity,
      };
    });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      customer_email: customerEmail,
      line_items: line_items,
      success_url: req.headers.origin + '/order-success.html?session_id={CHECKOUT_SESSION_ID}',
      cancel_url: req.headers.origin + '/order-cancelled.html',
    });

    res.json({ url: session.url });
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
};
