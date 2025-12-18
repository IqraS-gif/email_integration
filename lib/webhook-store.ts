// In-memory store for webhook data
interface WebhookData {
  subject: string;
  sender: string;
  fileName: string;
  timestamp: Date;
}

class WebhookStore {
  private data: WebhookData[] = [];
  private listeners: Set<(data: WebhookData) => void> = new Set();

  addWebhook(data: { subject: string; sender: string; fileName: string }) {
    const webhookData: WebhookData = {
      ...data,
      timestamp: new Date(),
    };
    this.data.unshift(webhookData); // Add to beginning
    // Keep only last 100 entries
    if (this.data.length > 100) {
      this.data = this.data.slice(0, 100);
    }
    // Notify all listeners
    this.listeners.forEach((listener) => listener(webhookData));
  }

  getAll() {
    return this.data;
  }

  subscribe(listener: (data: WebhookData) => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

export const webhookStore = new WebhookStore();

