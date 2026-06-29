# ShopEase - Next.js 16 Ecommerce Platform

A modern, full-featured ecommerce application built with Next.js 16, Supabase, and Stripe.

## Features

- 🛍️ **Product Catalog**: Browse and search products
- 🔐 **Authentication**: Secure user registration and login via Supabase
- 🛒 **Shopping Cart**: Add/remove items with persistent storage
- 💳 **Checkout**: Complete checkout flow with order management
- 📦 **Order History**: View past orders and order status
- 💾 **Real-time Database**: Supabase for reliable data management
- 🎨 **Responsive Design**: Mobile-friendly UI with Tailwind CSS
- ⚡ **Performance**: Built with Next.js 16 App Router for optimal performance

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend**: Node.js API routes, Supabase
- **Database**: PostgreSQL (via Supabase)
- **Authentication**: Supabase Auth
- **Payment**: Stripe (ready to integrate)
- **State Management**: Zustand
- **Styling**: Tailwind CSS, PostCSS

## Prerequisites

- Node.js 18+ and npm/yarn
- Supabase account (free tier available at https://supabase.com)
- Stripe account for payment processing (optional)

## Getting Started

### 1. Clone and Setup

```bash
cd next-js-ecom
npm install
```

### 2. Configure Supabase

1. Create a new project on [Supabase](https://supabase.com)
2. Copy your project URL and anon key
3. Create `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
STRIPE_PUBLIC_KEY=your_stripe_public_key
STRIPE_SECRET_KEY=your_stripe_secret_key
```

### 3. Setup Supabase Database

Run the following SQL in your Supabase SQL Editor to create necessary tables:

```sql
-- Products table
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  image TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Orders table
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  items JSONB NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Insert sample products
INSERT INTO products (name, description, price, image) VALUES
  ('Premium Wireless Headphones', 'High-quality sound with noise cancellation', 99.99, 'https://via.placeholder.com/300?text=Headphones'),
  ('Smart Watch', 'Feature-rich smartwatch with fitness tracking', 199.99, 'https://via.placeholder.com/300?text=SmartWatch'),
  ('Portable Charger', '20000mAh portable power bank', 29.99, 'https://via.placeholder.com/300?text=Charger'),
  ('USB-C Cable', 'Durable 2-meter charging cable', 14.99, 'https://via.placeholder.com/300?text=Cable'),
  ('Webcam 4K', 'Ultra HD webcam for streaming', 79.99, 'https://via.placeholder.com/300?text=Webcam');
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
next-js-ecom/
├── app/                 # Next.js App Router
│   ├── api/            # API routes
│   ├── auth/           # Authentication pages
│   ├── products/       # Product listing
│   ├── checkout/       # Checkout page
│   ├── orders/         # Order history
│   └── layout.tsx      # Root layout
├── components/         # Reusable React components
├── lib/               # Utility functions and helpers
│   ├── supabase/      # Supabase client and queries
│   └── store/         # Zustand stores (auth, cart)
├── types/             # TypeScript type definitions
├── public/            # Static assets
└── package.json       # Dependencies and scripts
```

## Key Features Implementation

### Authentication
- User signup and login via Supabase Auth
- Session management with Zustand
- Protected routes and user context

### Product Catalog
- Fetch products from Supabase
- Product card component with image and price
- Responsive grid layout

### Shopping Cart
- Add/remove items from cart
- Update quantities
- Persistent storage using Zustand + localStorage
- Real-time cart total calculation

### Checkout Flow
- Shipping address form
- Payment information form
- Order creation and storage
- Order confirmation

### Order Management
- View user's order history
- Track order status
- Display order details and amounts

## API Endpoints

### Products
- `GET /api/products` - Get all products
- `GET /api/products?id=<id>` - Get specific product
- `POST /api/products` - Create product (admin)

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders?userId=<id>` - Get user orders

### Payment
- `POST /api/payment` - Process payment (Stripe integration ready)

### Health Check
- `GET /api/health` - API status

## Development Commands

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint
```

## Next Steps & Customization

1. **Stripe Integration**: Implement actual payment processing in `/api/payment/route.ts`
2. **Email Notifications**: Add transactional emails via Supabase Functions or SendGrid
3. **Admin Dashboard**: Create admin panel for product management
4. **Search & Filtering**: Add product search and filter functionality
5. **User Reviews**: Implement product review system
6. **Inventory Management**: Track product stock levels
7. **Analytics**: Add analytics for sales and user behavior
8. **Shipping Integration**: Integrate with shipping providers

## Troubleshooting

### Products Not Loading
- Verify Supabase URL and anon key in `.env.local`
- Check that the `products` table exists in your Supabase database
- Run the sample data SQL script provided above

### Authentication Issues
- Ensure email confirmations are enabled in Supabase Auth settings
- Check auth state initialization in `Header.tsx`

### Cart Not Persisting
- Verify localStorage is not disabled in browser
- Check browser console for any errors

## Deployment

### Deploy to Vercel

```bash
git init
git add .
git commit -m "Initial commit"
git push -u origin main
```

Then:
1. Go to [Vercel](https://vercel.com)
2. Import your repository
3. Add environment variables
4. Deploy

## License

MIT License - feel free to use for your projects

## Support

For issues or questions:
1. Check Supabase documentation
2. Review Next.js docs
3. Check browser console for errors
4. Verify environment variables are set correctly
