import { NextRequest, NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    message: 'ShopEase API is running',
    endpoints: {
      products: '/api/products',
      orders: '/api/orders',
      payment: '/api/payment',
    },
  })
}
