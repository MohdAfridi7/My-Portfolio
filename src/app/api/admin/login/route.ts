import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE, checkCredentials, cookieOptions, createSessionToken, loginBlocked, loginFailed, loginSucceeded } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  if (loginBlocked(ip)) return NextResponse.json({ error: 'Too many attempts. Try again in 15 minutes.' }, { status: 429 });

  const body = await req.json().catch(() => ({}));
  try {
    if (!checkCredentials(String(body.username ?? ''), String(body.password ?? ''))) {
      loginFailed(ip);
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
    }
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
  loginSucceeded(ip);
  try {
    const res = NextResponse.json({ ok: true });
    res.cookies.set(COOKIE, createSessionToken(), cookieOptions);
    return res;
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
