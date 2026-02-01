# AI Business Tracker

A React + Node.js web application that allows users to upload a CSV file of businesses, automatically researches each business using the Anthropic Claude API, and displays the results in a searchable interface.

## Setup

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Configure Environment

Copy `.env.example` to `.env` and add your Anthropic API key:

```bash
cp .env.example .env
```

Edit `.env`:
```
ANTHROPIC_API_KEY=your_api_key_here
PORT=3001
```

### 3. Run the Application

Start both server and client:
```bash
npm run dev
```

Or run them separately:
```bash
# Terminal 1 - Backend (port 3001)
npm run server

# Terminal 2 - Frontend (port 5173)
npm run client
```

### 4. Open the Application

Visit http://localhost:5173

## Usage

1. Upload a CSV file containing business names (first column or column named "name", "business", or "company")
2. The app will automatically research each business using Claude AI
3. Browse the business cards to see summaries
4. Click any card to view detailed information
5. Use the search bar to filter businesses

## CSV Format

Your CSV file should have business names. Examples:

```csv
name
Acme Corporation
Tech Innovations Inc
Local Coffee Shop
```

Or:
```csv
business,location
Acme Corporation,New York
Tech Innovations Inc,San Francisco
```

## Features

- CSV file upload (drag & drop or click)
- AI-powered business research via Claude API
- Searchable business list
- Detailed business view with contact info
- Data persistence via localStorage
- Modern, responsive UI
