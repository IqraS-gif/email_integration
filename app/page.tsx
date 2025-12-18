'use client';

import { useEffect, useState } from 'react';
import io, { Socket } from 'socket.io-client';

interface InvoiceData {
  subject: string;
  sender: string;
  fileBase64: string;
}

export default function Home() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [invoice, setInvoice] = useState<InvoiceData | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Initialize Socket.io client
    const socketInstance = io('http://localhost:3000', {
      transports: ['websocket', 'polling'],
    });

    socketInstance.on('connect', () => {
      console.log('Connected to server');
      setIsConnected(true);
    });

    socketInstance.on('disconnect', () => {
      console.log('Disconnected from server');
      setIsConnected(false);
    });

    socketInstance.on('new-invoice', (data: InvoiceData) => {
      console.log('New invoice received:', data);
      setInvoice(data);

      // Convert base64 to Blob and create URL
      if (data.fileBase64) {
        try {
          // Remove data URL prefix if present (e.g., "data:application/pdf;base64,")
          const base64Data = data.fileBase64.includes(',')
            ? data.fileBase64.split(',')[1]
            : data.fileBase64;

          // Convert base64 to binary
          const binaryString = atob(base64Data);
          const bytes = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }

          // Create Blob and URL
          const blob = new Blob([bytes], { type: 'application/pdf' });
          const url = URL.createObjectURL(blob);
          setPdfUrl(url);
        } catch (error) {
          console.error('Error converting base64 to Blob:', error);
        }
      }
    });

    setSocket(socketInstance);

    // Cleanup
    return () => {
      socketInstance.close();
    };
  }, []);

  // Cleanup PDF URL when component unmounts
  useEffect(() => {
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [pdfUrl]);

  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Invoice Live Feed</h1>
      
      <div style={{ marginBottom: '1rem' }}>
        <span
          style={{
            display: 'inline-block',
            padding: '0.5rem 1rem',
            borderRadius: '4px',
            backgroundColor: isConnected ? '#10b981' : '#ef4444',
            color: 'white',
            fontWeight: 'bold',
          }}
        >
          {isConnected ? '● Connected' : '○ Disconnected'}
        </span>
      </div>

      {!invoice ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>
          <p>Waiting for invoice data...</p>
          <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
            Send a POST request to <code>/api/webhook</code> with subject, sender, and fileBase64
          </p>
        </div>
      ) : (
        <div>
          <div
            style={{
              padding: '1.5rem',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              backgroundColor: '#f0f9ff',
              marginBottom: '2rem',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            }}
          >
            <h2 style={{ marginTop: 0 }}>Latest Invoice</h2>
            <div style={{ marginTop: '1rem' }}>
              <div style={{ marginBottom: '0.75rem' }}>
                <strong>Subject:</strong> {invoice.subject}
              </div>
              <div style={{ marginBottom: '0.75rem' }}>
                <strong>Sender:</strong> {invoice.sender}
              </div>
            </div>
          </div>

          {pdfUrl && (
            <div
              style={{
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                overflow: 'hidden',
                backgroundColor: 'white',
              }}
            >
              <div style={{ padding: '1rem', backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                <strong>PDF Preview</strong>
              </div>
              <iframe
                src={pdfUrl}
                style={{
                  width: '100%',
                  height: '800px',
                  border: 'none',
                }}
                title="PDF Preview"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

