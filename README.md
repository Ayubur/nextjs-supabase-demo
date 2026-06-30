# ShopEase - Next.js 16 Ecommerce Platform

A simple ecommerce application built with Next.js 16 and Supabase to demonstrate authentication, database operations, and project configuration..

## Features

- **Product Catalog**: Browse products
- **Authentication**: Secure user registration and login via Supabase (email/password + OTP)
- **Shopping Cart**: Add/remove items with persistent localStorage storage
- **Checkout**: Complete checkout flow with atomic order creation
- **Order History**: View past orders and order status
- **Order Emails**: Automated confirmation emails via Supabase Edge Functions + Resend
- **Real-time Database**: Supabase PostgreSQL for reliable data management
- **Responsive Design**: Mobile-friendly UI with Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes + Server Actions, Supabase
- **Database**: PostgreSQL (via Supabase)
- **Authentication**: Supabase Auth (email/password, OTP)
- **Payment**: Stripe (ready to integrate)
- **Email**: Resend (via Supabase Edge Function)
- **State Management**: Zustand

## Prerequisites

- Node.js 18+ and npm
- Supabase account (free tier available at https://supabase.com)
- Stripe account for payment processing (optional)
- Resend account for order emails (optional)

## Getting Started

### 1. Clone and Install

```bash
cd next-js-ecom
npm install
```

### 2. Configure Environment

Copy `.env.local.example` to `.env.local` and fill in your values:

```env
NEXT_PUBLIC_BASE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
STRIPE_PUBLIC_KEY=your_stripe_public_key
STRIPE_SECRET_KEY=your_stripe_secret_key
```

### 3. Setup Supabase Database

Run the following SQL in your Supabase SQL Editor in order.

#### Tables

```sql
-- Profiles (public mirror of auth.users, auto-populated by trigger)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Users (public profile mirror of auth.users)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL,
  password TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Products
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  image TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  stock INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Orders
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id),
  total_amount DECIMAL(10, 2) NOT NULL,
  status TEXT DEFAULT 'PENDING',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Order Items (normalized line items)
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id),
  product_id UUID NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL
);
```

#### Trigger: auto-update `updated_at`

```sql
-- Reusable trigger function
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to products
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Apply to orders
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
```

#### Trigger: auto-create profile on signup

Whenever a new user signs up via Supabase Auth, this trigger inserts a matching row into the public `profiles` table.

```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email)
  VALUES (NEW.id, NEW.email)
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

#### Function: `create_order_with_items`

Creates an order and its line items atomically. Called via Supabase RPC from the checkout flow.

```sql
CREATE OR REPLACE FUNCTION create_order_with_items(
  p_user_id UUID,
  p_total_amount DECIMAL,
  p_items JSONB
)
RETURNS JSON AS $$
DECLARE
  v_order_id UUID;
  v_item JSONB;
BEGIN
  -- Create the order
  INSERT INTO orders (user_id, total_amount, status)
  VALUES (p_user_id, p_total_amount, 'PENDING')
  RETURNING id INTO v_order_id;

  -- Insert each line item
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    INSERT INTO order_items (order_id, product_id, quantity, unit_price)
    VALUES (
      v_order_id,
      (v_item->>'productId')::UUID,
      (v_item->>'quantity')::INTEGER,
      (v_item->>'price')::DECIMAL
    );
  END LOOP;

  RETURN json_build_object('order_id', v_order_id);
END;
$$ LANGUAGE plpgsql;
```

`p_items` expects a JSON array of objects: `[{ "productId": "<uuid>", "quantity": 1, "price": 9.99 }, ...]`

#### Sample Products

```sql
INSERT INTO products (name, description, price, image, is_active, stock) VALUES
  ('Premium Wireless Headphones', 'High-quality sound with noise cancellation', 99.99, 'https://via.placeholder.com/300?text=Headphones', true, 50),
  ('Smart Watch', 'Feature-rich smartwatch with fitness tracking', 199.99, 'https://via.placeholder.com/300?text=SmartWatch', true, 30),
  ('Portable Charger', '20000mAh portable power bank', 29.99, 'https://via.placeholder.com/300?text=Charger', true, 100),
  ('USB-C Cable', 'Durable 2-meter charging cable', 14.99, 'https://via.placeholder.com/300?text=Cable', true, 200),
  ('Webcam 4K', 'Ultra HD webcam for streaming', 79.99, 'https://via.placeholder.com/300?text=Webcam', true, 25);
```

### 4. Deploy the Order Email Edge Function (Optional)

The `supabase/functions/send-order-email` Edge Function sends order confirmation emails via [Resend](https://resend.com). To enable it:

1. Install the Supabase CLI: `npm install -g supabase`
2. Link your project: `supabase link --project-ref <your-project-ref>`
3. Set the Resend secret: `supabase secrets set RESEND_API_KEY=your_resend_api_key`
4. Deploy the function: `supabase functions deploy send-order-email`

If not deployed, the checkout flow still works — the email call is fire-and-forget and failures are logged but not surfaced to the user.

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Schema Overview

```
profiles
  id → auth.users.id, email (unique), created_at
  (auto-populated by on_auth_user_created trigger)

products
  id, name, description, price, image, is_active, stock, created_at, updated_at

orders
  id, user_id → users.id, total_amount, status, created_at, updated_at

order_items
  id, order_id → orders.id, product_id → products.id, quantity, unit_price

users
  id, email, password, created_at
```

Order status values: `PENDING | PROCESSING | COMPLETED | CANCELLED`

## API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/products` | List all products |
| GET | `/api/products?id=<uuid>` | Get single product |
| POST | `/api/products` | Create product |
| GET | `/api/orders` | Get orders for authenticated user |
| POST | `/api/orders` | Create order (calls `create_order_with_items` RPC) |
| POST | `/api/payment` | Process payment (Stripe stub) |
| GET | `/api/health` | API health check |

## Development Commands

```bash
npm run dev      # Start development server (localhost:3000)
npm run build    # Build for production
npm start        # Start production server
npm run lint     # Run ESLint
```

## Deployment

### Deploy to Vercel

1. Push your repository to GitHub
2. Import the repository at [vercel.com](https://vercel.com)
3. Add all environment variables from `.env.local`
4. Deploy

## Troubleshooting

**Products not loading** — verify `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local`, and confirm the `products` table exists with sample data.

**Authentication issues** — ensure the `NEXT_PUBLIC_BASE_URL` is set correctly so the OTP/OAuth callback redirects to the right URL.

**Cart not persisting** — the cart is stored in `localStorage` under the key `cart-store`. Check that localStorage is not disabled in the browser.

**Order emails not sending** — confirm `RESEND_API_KEY` is set as a Supabase secret (not in `.env.local`) and that the Edge Function is deployed.

## License

MIT License
