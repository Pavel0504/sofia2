import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function GET() {
  try {
    const supabase = await createClient();
    
    const { data: webinars, error } = await supabase
      .from('webinars')
      .select(`
        *,
        webinar_videos(*),
        webinar_documents(*)
      `);
    
    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    // Transform the data to match expected format
    const webinarsWithMedia = (webinars || []).map((webinar: any) => ({
      ...webinar,
      videos: webinar.webinar_videos || [],
      documents: webinar.webinar_documents || []
    }));

    return NextResponse.json(webinarsWithMedia);
  } catch (error) {
    console.error('Error fetching webinars:', error);
    return NextResponse.json({ error: 'Failed to fetch webinars' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const data = await request.json();
    
    const { data: webinar, error } = await supabase
      .from('webinars')
      .insert([{
        ...data,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }])
      .select()
      .single();
    
    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json(webinar);
  } catch (error) {
    console.error('Error creating webinar:', error);
    return NextResponse.json({ error: 'Failed to create webinar' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { id, ...updateData } = await request.json();
    
    const { error } = await supabase
      .from('webinars')
      .update({
        ...updateData,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);
    
    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating webinar:', error);
    return NextResponse.json({ error: 'Failed to update webinar' }, { status: 500 });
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
      .from('webinars')
      .delete()
      .eq('id', id);
    
    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting webinar:', error);
    return NextResponse.json({ error: 'Failed to delete webinar' }, { status: 500 });
  }
}