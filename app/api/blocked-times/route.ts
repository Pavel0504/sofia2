import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    console.log('API: Loading blocked times for date range:', { startDate, endDate });

    let query = supabase.from('blocked_times').select('*');
    
    if (startDate && endDate) {
      query = query
        .gte('date', startDate)
        .lte('date', endDate);
    }
    
    query = query.order('date', { ascending: true }).order('time', { ascending: true });
    
    const { data, error } = await query;
    
    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    console.log('API: Returning blocked times:', data?.length || 0, 'records');
    console.log('API: Blocked times data:', data);
    return NextResponse.json(data || []);
  } catch (error) {
    console.error('Error fetching blocked times:', error);
    return NextResponse.json({ error: 'Failed to fetch blocked times' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const data = await request.json();
    
    const { data: blockedTime, error } = await supabase
      .from('blocked_times')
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
    
    return NextResponse.json(blockedTime);
  } catch (error) {
    console.error('Error creating blocked time:', error);
    return NextResponse.json({ error: 'Failed to create blocked time' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const date = searchParams.get('date');
    
    if (id) {
      // Delete specific blocked time by ID
      const { error } = await supabase
        .from('blocked_times')
        .delete()
        .eq('id', id);
      
      if (error) {
        console.error('Supabase error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
    } else if (date) {
      // Delete all blocked times for a specific date
      const { error } = await supabase
        .from('blocked_times')
        .delete()
        .eq('date', date);
      
      if (error) {
        console.error('Supabase error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
    } else {
      return NextResponse.json({ error: 'ID or date is required' }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting blocked time:', error);
    return NextResponse.json({ error: 'Failed to delete blocked time' }, { status: 500 });
  }
}