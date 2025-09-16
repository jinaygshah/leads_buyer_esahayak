import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { BuyerService } from '@/lib/services/buyer.service';
import { CsvRowSchema } from '@/lib/validation/schema';
import { z } from 'zod';
import Papa from 'papaparse';

const buyerService = new BuyerService();

type CsvRow = z.infer<typeof CsvRowSchema>;

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const text = await file.text();
    const parsed = Papa.parse<CsvRow>(text, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false,
    });

    if (parsed.data.length > 200) {
      return NextResponse.json(
        { error: 'CSV file cannot contain more than 200 rows' },
        { status: 400 }
      );
    }

    const validRows: CsvRow[] = [];
    const errors: Array<{ row: number; errors: string[] }> = [];

    parsed.data.forEach((row, index) => {
      try {
        const validatedRow = CsvRowSchema.parse(row);
        validRows.push(validatedRow);
      } catch (err) {
        if (err instanceof z.ZodError) {
          errors.push({
            row: index + 2,
            errors: err.errors.map(e => `${e.path.join('.')}: ${e.message}`),
          });
        }
      }
    });

    // Only import valid rows
    const importedBuyers = validRows.length > 0
      ? await buyerService.createBuyersFromCsv(validRows, session.user.id)
      : [];

    return NextResponse.json({
      success: true,
      imported: importedBuyers.length,
      errors,
      totalRows: parsed.data.length,
    });
  } catch (error) {
    console.error('Error importing CSV:', error);
    return NextResponse.json(
      { error: 'Failed to import CSV file' },
      { status: 500 }
    );
  }
}
