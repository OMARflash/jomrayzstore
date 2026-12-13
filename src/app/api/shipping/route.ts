import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const governorate = searchParams.get('governorate');

    if (governorate) {
      const rate = await prisma.shippingRate.findFirst({
        where: {
          OR: [
            { governorate: { equals: governorate } },
            { governorateAr: { equals: governorate } },
          ],
        },
      });

      if (!rate) {
        return NextResponse.json({ rate: 60, estimatedDays: '2-3 business days' });
      }

      return NextResponse.json(rate);
    }

    const rates = await prisma.shippingRate.findMany({
      orderBy: { governorate: 'asc' },
    });

    return NextResponse.json({ rates });
  } catch (error) {
    return NextResponse.json({ message: 'Failed to fetch shipping rates' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 403 });
    }

    const { governorate, governorateAr, rate, estimatedDays } = await req.json();
    if (!governorate?.trim()) {
      return NextResponse.json({ message: 'Governorate name is required' }, { status: 400 });
    }

    const parsedRate = Math.max(0, parseFloat(rate) || 0);
    const created = await prisma.shippingRate.create({
      data: {
        governorate: governorate.trim(),
        governorateAr: (governorateAr || governorate).trim(),
        rate: parsedRate,
        estimatedDays: estimatedDays?.trim() || '2-3 business days',
        isActive: true,
      },
    });

    return NextResponse.json({ success: true, rate: created }, { status: 201 });
  } catch (error: any) {
    const status = error.code === 'P2002' ? 409 : 500;
    return NextResponse.json(
      { message: status === 409 ? 'Governorate already exists' : 'Failed to create shipping rate' },
      { status }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 403 });
    }

    const body = await req.json();

    if (body.bulk) {
      const parsedRate = body.rate !== undefined && body.rate !== '' ? Math.max(0, parseFloat(body.rate)) : undefined;
      const updateData: any = {};
      if (parsedRate !== undefined && !isNaN(parsedRate)) updateData.rate = parsedRate;
      if (body.estimatedDays?.trim()) updateData.estimatedDays = body.estimatedDays.trim();

      if (Object.keys(updateData).length === 0) {
        return NextResponse.json({ message: 'Nothing to update' }, { status: 400 });
      }

      await prisma.shippingRate.updateMany({ data: updateData });
      const rates = await prisma.shippingRate.findMany({ orderBy: { governorate: 'asc' } });
      return NextResponse.json({ success: true, rates });
    }

    const { id, governorate, governorateAr, rate, estimatedDays, isActive } = body;
    const parsedRate = rate !== undefined && rate !== '' ? Math.max(0, parseFloat(rate)) : undefined;

    const updated = await prisma.shippingRate.update({
      where: { id },
      data: {
        governorate: governorate !== undefined ? governorate.trim() : undefined,
        governorateAr: governorateAr !== undefined ? governorateAr.trim() : undefined,
        rate: parsedRate !== undefined && !isNaN(parsedRate) ? parsedRate : undefined,
        estimatedDays: estimatedDays !== undefined ? estimatedDays.trim() : undefined,
        isActive: isActive !== undefined ? Boolean(isActive) : undefined,
      },
    });

    return NextResponse.json({ success: true, rate: updated });
  } catch (error: any) {
    return NextResponse.json({ message: 'Failed to update shipping rate' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 403 });
    }

    const { id } = await req.json();
    if (!id) {
      return NextResponse.json({ message: 'Shipping rate ID is required' }, { status: 400 });
    }

    await prisma.shippingRate.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ message: 'Failed to delete shipping rate' }, { status: 500 });
  }
}
