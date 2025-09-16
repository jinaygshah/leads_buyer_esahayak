import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { BuyerService } from '@/lib/services/buyer.service';
import { BuyerUpdateSchema } from '@/lib/validation/schema';
import { updateRateLimiter } from '@/lib/rate-limiter';

const buyerService = new BuyerService();

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const result = await buyerService.getBuyerWithHistory(params.id);
    if (!result) {
      return NextResponse.json({ error: 'Buyer not found' }, { status: 404 });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching buyer:', error);
    return NextResponse.json(
      { error: 'Failed to fetch buyer' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Rate limiting
    const identifier = session.user.id;
    const rateLimitResult = updateRateLimiter.check(identifier);
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const validatedData = BuyerUpdateSchema.parse({ ...body, id: params.id });

    const buyer = await buyerService.updateBuyer(params.id, validatedData, session.user.id);
    return NextResponse.json(buyer);
  } catch (error) {
    console.error('Error updating buyer:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('Record has been modified')) {
        return NextResponse.json(
          { error: 'Record has been modified by another user. Please refresh and try again.' },
          { status: 409 }
        );
      }
      if (error.message.includes('Not authorized')) {
        return NextResponse.json(
          { error: 'Not authorized to update this buyer' },
          { status: 403 }
        );
      }
      if (error.message.includes('validation')) {
        return NextResponse.json(
          { error: 'Validation failed', details: error.message },
          { status: 400 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Failed to update buyer' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await buyerService.deleteBuyer(params.id, session.user.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting buyer:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('Not authorized')) {
        return NextResponse.json(
          { error: 'Not authorized to delete this buyer' },
          { status: 403 }
        );
      }
      if (error.message.includes('not found')) {
        return NextResponse.json(
          { error: 'Buyer not found' },
          { status: 404 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Failed to delete buyer' },
      { status: 500 }
    );
  }
}