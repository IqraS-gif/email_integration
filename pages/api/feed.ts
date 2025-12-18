import type { NextApiRequest, NextApiResponse } from 'next';
import { webhookStore } from '@/lib/webhook-store';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Set up Server-Sent Events
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  // Send initial data
  const initialData = webhookStore.getAll();
  res.write(`data: ${JSON.stringify(initialData)}\n\n`);

  // Subscribe to new webhook data
  const unsubscribe = webhookStore.subscribe((data) => {
    res.write(`data: ${JSON.stringify([data])}\n\n`);
  });

  // Clean up on client disconnect
  req.on('close', () => {
    unsubscribe();
    res.end();
  });
}

