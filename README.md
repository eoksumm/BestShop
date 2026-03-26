# BestShop - E-Commerce Web Application

This is my individual project for the B204 App & Web Development course. A full-stack tech store where you can browse, add, search, and buy gadgets using a test payment system.

## Project Features
- **Product List:** View all tech items with details and images.
- **Search:** Find products quickly by typing their name.
- **Cart System:** Add items to a cart.
- **Checkout:** Simulated payment process using Stripe.
- **Order History:** Check your past orders by email.

## Tech Used
- **Frontend:** HTML, CSS, JavaScript (Bootstrap 5)
- **Backend:** Node.js & Express.js
- **Database:** MongoDB & Mongoose
- **Container:** Docker

## How to setup the project

### 1. Local Setup
1. Clone the repository.
2. Create a `.env` file and add these:
   ```env
   PORT=3000
   MONGO_URI=mongodb://localhost:27017/bestshop
   STRIPE_SECRET_KEY=your_test_key_here
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run locally:
   ```bash
   npm run dev
   ```

### 2. Docker Setup
1. Make sure Docker Desktop is running.
2. Run containers:
   ```bash
   docker compose up --build
   ```
3. Open app: `http://localhost:3000`
4. Stop containers:
   ```bash
   docker compose down
   ```
