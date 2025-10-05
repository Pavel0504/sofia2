import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const clientId = searchParams.get('clientId');
    
    if (!clientId) {
      return NextResponse.json({ error: 'Client ID is required' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('client_webinars')
      .select(`
        *,
        webinar:webinars(
          *,
          webinar_videos(*),
          webinar_documents(*)
        )
      `)
      .eq('client_id', clientId)
      .gte('expires_at', new Date().toISOString());
    
    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json(data || []);
  } catch (error) {
    console.error('Error fetching client webinars:', error);
    return NextResponse.json({ error: 'Failed to fetch client webinars' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { clientId, webinarId, accessMonths } = await request.json();
    
    const expiresAt = new Date();
    expiresAt.setMonth(expiresAt.getMonth() + accessMonths);
    
    const { data, error } = await supabase
      .from('client_webinars')
      .insert([{
        client_id: clientId,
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
    console.error('Error adding webinar to client:', error);
    return NextResponse.json({ error: 'Failed to add webinar to client' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const { error } = await supabase
      .from('client_webinars')
      .delete()
      .eq('id', id);
    
    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error removing webinar from client:', error);
    return NextResponse.json({ error: 'Failed to remove webinar from client' }, { status: 500 });
  }
}