import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { signJwtToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    const admin = await prisma.user.findFirst({
      where: { role: 'ADMIN' },
    });

    if (!admin) {
      return NextResponse.json({ message: 'Demo admin account not found' }, { status: 404 });
    }

    const sessionPayload = {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: 'ADMIN' as const,
      phone: admin.phone,
    };

    const token = signJwtToken(sessionPayload);

    const response = NextResponse.json({
      success: true,
      user: sessionPayload,
    });

    response.cookies.set({
      name: 'jomrayz_token',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error) {
    console.error('Demo admin login error:', error);
    return NextResponse.json({ message: 'Failed to sign in as demo admin' }, { status: 500 });
  }
}
