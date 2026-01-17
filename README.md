# Invoice Capture App

A web application for capturing and digitizing supplier invoices using AI. Upload invoice photos, automatically extract data with GPT-4o-mini, and save to Notion.

## Features

- **Drag & Drop Upload** - Easy invoice image upload
- **AI Extraction** - GPT-4o-mini reads and extracts invoice data
- **Preview & Edit** - Review extracted data before saving
- **Duplicate Detection** - Warns about potential duplicate invoices
- **Notion Integration** - Saves invoices and line items to Notion databases
- **Google Drive Storage** - Invoice images stored in Google Drive
- **History View** - Browse and filter past invoices

## Tech Stack

- **Frontend**: Next.js 16 + Tailwind CSS
- **Backend**: n8n Cloud (webhooks)
- **AI**: OpenAI GPT-4o-mini
- **Storage**: Google Drive + Notion

## Setup

### 1. Environment Variables

Create a `.env.local` file:

```
NOTION_API_KEY=secret_xxxxxxxxxxxxxxxxx
```

Get your Notion API key from [notion.so/my-integrations](https://www.notion.so/my-integrations)

### 2. Notion Integration

Share your Invoices database with the integration you created.

### 3. n8n Workflow

The n8n workflow "Invoice Capture - Extract & Store" must be active with:
- Google Drive credentials
- OpenAI credentials
- Notion credentials

Webhook URLs:
- Extract: `https://hanumet.app.n8n.cloud/webhook/invoice-extract`
- Confirm: `https://hanumet.app.n8n.cloud/webhook/invoice-confirm`

### 4. Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deployment

Deploy to Vercel:

1. Push to GitHub
2. Import project in Vercel
3. Add `NOTION_API_KEY` environment variable
4. Deploy

## Notion Database Structure

### Invoices Database
- Invoice Number (Title)
- Supplier (Select)
- Restaurant (Select): Mae Sri, Pamika Thai, Garden Room
- Invoice Date (Date)
- Total Amount (Number)
- Currency (Select): CAD, USD
- Image Link (URL)
- Items Count (Number)
- Status (Select): Pending Review, Confirmed, Error

### Invoice Items Database
- Product Name (Title)
- Invoice (Relation → Invoices)
- Quantity (Number)
- Unit (Select): kg, lb, case, each, L, box, bag
- Unit Price (Number)
- Line Total (Number)
- Rollups: Supplier, Restaurant, Invoice Date
