import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
export async function GET(request: Request) {
const { searchParams } = new URL(request.url);
const token_hash = searchParams.get('token_hash');
const type = searchParams.get('type');
const next = searchParams.get('next')?? '/';
if (token_hash && type) {
const supabase = await createClient();
const { error } = await supabase.auth.verifyOtp({
type: type as any,
token_hash,
});
if (!error) {
return NextResponse.redirect(next);
}
}
// return the user to an error page with instructions
return NextResponse.redirect('/error');
}