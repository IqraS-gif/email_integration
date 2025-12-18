import type { NextApiRequest, NextApiResponse } from 'next';
import { webhookStore } from '@/lib/webhook-store';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { subject, sender, fileName } = req.body;

  // Log to console
  console.log('=== Webhook Received ===');
  console.log('Subject:', subject);
  console.log('Sender:', sender);
  console.log('FileName:', fileName);
  console.log('=======================');

  // Store the webhook data
  webhookStore.addWebhook({
    subject: subject || 'N/A',
    sender: sender || 'N/A',
    fileName: fileName || 'N/A',
  });

  res.status(200).json({ success: true });
}

