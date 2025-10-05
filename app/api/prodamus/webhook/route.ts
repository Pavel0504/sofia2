import { NextRequest, NextResponse } from 'next/server';
import { ProdamusHmac } from '@/lib/prodamus';
import { createClient } from '@/utils/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const secretKey = process.env.PRODAMUS_SECRET_KEY;
    if (!secretKey) {
      console.error('PRODAMUS_SECRET_KEY not configured');
      return NextResponse.json({ error: 'Configuration error' }, { status: 500 });
    }

    const signature = request.headers.get('sign') || request.headers.get('Sign');
    if (!signature) {
      console.error('Missing signature header');
      return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
    }

    let body: any;
    const contentType = request.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
      body = await request.json();
    } else {
      const formData = await request.formData();
      body = {};
      formData.forEach((value, key) => {
        const keys = key.match(/([^\[\]]+)/g) || [];
        if (keys.length === 1) {
          body[key] = value;
        } else {
          let current = body;
          for (let i = 0; i < keys.length - 1; i++) {
            const k = keys[i];
            if (!current[k]) {
              current[k] = isNaN(Number(keys[i + 1])) ? {} : [];
            }
            current = current[k];
          }
          const lastKey = keys[keys.length - 1];
          if (Array.isArray(current)) {
            current[Number(lastKey)] = value;
          } else {
            current[lastKey] = value;
          }
        }
      });
    }

    const isValid = ProdamusHmac.verify(body, secretKey, signature);
    if (!isValid) {
      console.error('Invalid signature');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 403 });
    }

    const {
      order_id,
      order_num,
      customer_phone,
      customer_email,
      products,
      payment_status,
      payment_type,
      date,
      sum,
    } = body;

    if (payment_status !== 'success') {
      console.log(`Payment not successful for order ${order_id}: ${payment_status}`);
      return NextResponse.json({ status: 'ok' });
    }

    const supabase = await createClient();

    await supabase.from('payments').insert({
      order_id,
      order_num,
      customer_phone,
      customer_email,
      payment_status,
      payment_type,
      payment_date: date,
      amount: parseFloat(sum),
      products: products,
      webhook_data: body,
    });

    const orderIdParts = order_id.split('-');

    if (orderIdParts[0] === 'webinar' && orderIdParts.length >= 3) {
      const webinarId = orderIdParts[1];
      const clientLogin = orderIdParts.slice(2, -1).join('-');

      const { data: client } = await supabase
        .from('clients')
        .select('id')
        .eq('login', clientLogin)
        .maybeSingle();

      if (client) {
        await supabase.from('client_webinars').insert({
          client_id: client.id,
          webinar_id: webinarId,
          purchased_at: new Date().toISOString(),
        });

        console.log(`Webinar access granted: client=${client.id}, webinar=${webinarId}`);
      }
    } else if (orderIdParts[0] === 'booking') {
      try {
        const customerExtra = body.customer_extra || '';
        let bookingData;

        try {
          bookingData = JSON.parse(customerExtra);
        } catch {
          console.error('Failed to parse booking data from customer_extra');
          return NextResponse.json({ status: 'ok' });
        }

        if (bookingData.type === 'booking') {
          await supabase.from('bookings').insert({
            service_type: bookingData.service_type,
            client_name: bookingData.client_name,
            client_contact: bookingData.client_contact,
            booking_date: bookingData.booking_date,
            booking_time: bookingData.booking_time,
            status: 'confirmed',
            payment_status: 'paid',
          });

          console.log(`Booking created after payment: ${order_id}`);
        }
      } catch (error) {
        console.error('Error creating booking:', error);
      }
    }

    console.log(`Payment processed successfully: ${order_id}`);
    return NextResponse.json({ status: 'ok' });
  } catch (error) {
    console.error('Webhook processing error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
