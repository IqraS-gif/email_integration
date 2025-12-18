import { useState, useEffect } from 'react';

interface WebhookData {
  subject: string;
  sender: string;
  fileName: string;
  timestamp: string;
}

export default function Home() {
  const [webhooks, setWebhooks] = useState<WebhookData[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const eventSource = new EventSource('/api/feed');
    
    eventSource.onopen = () => {
      setIsConnected(true);
    };

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (Array.isArray(data)) {
          // If it's an array, it could be initial data or new data
          if (data.length > 0 && data[0].timestamp) {
            // New single webhook
            setWebhooks((prev) => [data[0], ...prev]);
          } else {
            // Initial data
            setWebhooks(data);
          }
        }
      } catch (error) {
        console.error('Error parsing SSE data:', error);
      }
    };

    eventSource.onerror = () => {
      setIsConnected(false);
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, []);

  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Webhook Live Feed</h1>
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

      {webhooks.length === 0 ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>
          <p>Waiting for webhook data...</p>
          <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
            Send a POST request to <code>/api/webhook</code> with subject, sender, and fileName
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {webhooks.map((webhook, index) => (
            <div
              key={index}
              style={{
                padding: '1.5rem',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                backgroundColor: index === 0 ? '#f0f9ff' : 'white',
                boxShadow: index === 0 ? '0 4px 6px rgba(0,0,0,0.1)' : 'none',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  {new Date(webhook.timestamp).toLocaleString()}
                </span>
                {index === 0 && (
                  <span
                    style={{
                      fontSize: '0.75rem',
                      padding: '0.25rem 0.5rem',
                      backgroundColor: '#10b981',
                      color: 'white',
                      borderRadius: '4px',
                    }}
                  >
                    NEW
                  </span>
                )}
              </div>
              <div style={{ marginTop: '0.75rem' }}>
                <div style={{ marginBottom: '0.5rem' }}>
                  <strong>Subject:</strong> {webhook.subject}
                </div>
                <div style={{ marginBottom: '0.5rem' }}>
                  <strong>Sender:</strong> {webhook.sender}
                </div>
                <div>
                  <strong>File Name:</strong> {webhook.fileName}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

