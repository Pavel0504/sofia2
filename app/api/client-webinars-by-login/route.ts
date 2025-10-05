import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { login, webinarId, accessMonths } = await request.json();
    
    // Find client by login
    const { data: client, error: clientError } = await supabase
      .from('clients')
      .select('id')
      .eq('login', login)
      .single();
    
    if (clientError || !client) {
      return NextResponse.json({ error: 'Пользователь не найден' }, { status: 404 });
    }
    
    const expiresAt = new Date();
    expiresAt.setMonth(expiresAt.getMonth() + accessMonths);
    
    const { data, error } = await supabase
      .from('client_webinars')
      .insert([{
        client_id: client.id,
        webinar_id: webinarId,
        expires_at: expiresAt.toISOString()
      }])
      .select()
      .single();
    
    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error adding webinar to client by login:', error);
    return NextResponse.json({ error: 'Failed to add webinar to client' }, { status: 500 });
  }
}