import { NextRequest, NextResponse } from 'next/server';
import { createPaymentLink } from '@/lib/prodamus';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { order_id, customer_phone, customer_email, customer_extra, products } = body;

    if (!order_id || !products || products.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields: order_id and products' },
        { status: 400 }
      );
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://sofia-sholohova.netlify.app';

    const paymentLink = createPaymentLink({
      order_id,
      customer_phone,
      customer_email,
      customer_extra,
      products,
      urlReturn: `${siteUrl}/`,
      urlSuccess: `${siteUrl}/payment-success?order_id=${order_id}`,
      urlNotification: `${siteUrl}/api/prodamus/webhook`,
    });

    return NextResponse.json({ paymentLink });
  } catch (error) {
    console.error('Error creating payment link:', error);
    return NextResponse.json(
      { error: 'Failed to create payment link' },
      { status: 500 }
    );
  }
}
