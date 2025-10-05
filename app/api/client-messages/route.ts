import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function GET() {
  try {
    const supabase = await createClient();
    
    const { data, error } = await supabase
      .from('client_messages')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json(data || []);
  } catch (error) {
    console.error('Error fetching client messages:', error);
    return NextResponse.json({ error: 'Failed to fetch client messages' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const data = await request.json();
    
    const { data: message, error } = await supabase
      .from('client_messages')
      .insert([{
        ...data,
        created_at: new Date().toISOString()
      }])
      .select()
      .single();
    
    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json(message);
  } catch (error) {
    console.error('Error creating client message:', error);
    return NextResponse.json({ error: 'Failed to create client message' }, { status: 500 });
  }
}