import { NextRequest, NextResponse } from 'next/server';
import { getSocketIO } from '@/lib/socket';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { subject, sender, fileBase64 } = body;

    // Log to console
    console.log('=== Webhook Received ===');
    console.log('Subject:', subject);
    console.log('Sender:', sender);
    console.log('FileBase64 length:', fileBase64?.length || 0);
    console.log('=======================');

    // Emit socket event
    const io = getSocketIO();
    if (io) {
      io.emit('new-invoice', {
        subject: subject || 'N/A',
        sender: sender || 'N/A',
        fileBase64: fileBase64 || '',
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error processing webhook:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

