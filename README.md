# Invoice Webhook Live Feed with Socket.io

A Next.js App Router application with Socket.io integration that receives webhook POST requests and displays invoices in real-time with PDF preview.

## Features

- **Real-time Updates**: Uses Socket.io for instant data delivery
- **PDF Preview**: Converts base64 PDF data to Blob and displays in iframe
- **Live Feed**: Shows subject and sender information immediately when webhook is received
- **Custom Server**: Integrated Socket.io server with Next.js

## Setup

1. **Install dependencies:**
```bash
npm install
```

2. **Run the development server:**
```bash
npm run dev
```

3. **Open your browser** to `http://localhost:3000` to see the live feed page.

## Usage

### Webhook Endpoint

Send POST requests to `/api/webhook` with the following JSON body:

```json
{
  "subject": "Invoice #12345",
  "sender": "billing@example.com",
  "fileBase64": "JVBERi0xLjQKJdPr6eEKMSAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwovUGFnZXMgMiAwIFIKPj4KZW5kb2JqCjIgMCBvYmoKPDwKL1R5cGUgL1BhZ2VzCi9LaWRzIFszIDAgUl0KL0NvdW50IDEKL01lZGlhQm94IFswIDAgNjEyIDc5Ml0KPj4KZW5kb2JqCjMgMCBvYmoKPDwKL1R5cGUgL1BhZ2UKL1BhcmVudCAyIDAgUgovUmVzb3VyY2VzIDw8Ci9Gb250IDw8Ci9GMSA0IDAgUgo+Pgo+PgovQ29udGVudHMgNSAwIFIKPj4KZW5kb2JqCjQgMCBvYmoKPDwKL1R5cGUgL0ZvbnQKL1N1YnR5cGUgL1R5cGUxCi9CYXNlRm9udCAvSGVsdmV0aWNhCj4+CmVuZG9iag..."
}
```

### Testing the Webhook

You can test it using PowerShell:

```powershell
$body = @{
    subject = "Test Invoice"
    sender = "test@example.com"
    fileBase64 = "JVBERi0xLjQKJdPr6eEKMSAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwovUGFnZXMgMiAwIFIKPj4KZW5kb2JqCjIgMCBvYmoKPDwKL1R5cGUgL1BhZ2VzCi9LaWRzIFszIDAgUl0KL0NvdW50IDEKL01lZGlhQm94IFswIDAgNjEyIDc5Ml0KPj4KZW5kb2JqCjMgMCBvYmoKPDwKL1R5cGUgL1BhZ2UKL1BhcmVudCAyIDAgUgovUmVzb3VyY2VzIDw8Ci9Gb250IDw8Ci9GMSA0IDAgUgo+Pgo+PgovQ29udGVudHMgNSAwIFIKPj4KZW5kb2JqCjQgMCBvYmoKPDwKL1R5cGUgL0ZvbnQKL1N1YnR5cGUgL1R5cGUxCi9CYXNlRm9udCAvSGVsdmV0aWNhCj4+CmVuZG9iag=="
} | ConvertTo-Json

Invoke-RestMethod -Uri http://localhost:3000/api/webhook -Method Post -ContentType "application/json" -Body $body
```

Or using curl:

```bash
curl -X POST http://localhost:3000/api/webhook \
  -H "Content-Type: application/json" \
  -d '{"subject":"Test Invoice","sender":"test@example.com","fileBase64":"JVBERi0xLjQK..."}'
```

## How It Works

1. **Custom Server** (`server.js`): Sets up both Next.js and Socket.io server
2. **API Route** (`app/api/webhook/route.ts`): Receives POST requests, logs data, and emits Socket.io events
3. **Frontend** (`app/page.tsx`): Connects to Socket.io, listens for `new-invoice` events, and displays the data
4. **PDF Display**: Converts base64 string to Blob and displays in an iframe

## Project Structure

```
webhook-live-feed/
├── app/
│   ├── api/
│   │   └── webhook/
│   │       └── route.ts      # POST endpoint for webhooks
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Main page with Socket.io client
├── lib/
│   └── socket.ts             # Socket.io instance management
├── server.js                 # Custom server with Socket.io
├── package.json
└── tsconfig.json
```

## Notes

- The `fileBase64` field should contain a base64-encoded PDF file
- The base64 string can include or exclude the data URL prefix (e.g., `data:application/pdf;base64,`)
- The PDF is displayed in an iframe immediately when received
- Socket.io connection status is shown on the page

