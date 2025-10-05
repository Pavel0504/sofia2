import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { login, password } = await request.json();
    
    const { data: client, error } = await supabase
      .from('clients')
      .select('*')
      .eq('login', login)
      .eq('password', password)
      .single();
    
    if (error || !client) {
      return NextResponse.json({ error: 'Неверный логин или пароль' }, { status: 401 });
    }
    
    return NextResponse.json({ client });
  } catch (error) {
    console.error('Error authenticating client:', error);
    return NextResponse.json({ error: 'Failed to authenticate' }, { status: 500 });
  }
}