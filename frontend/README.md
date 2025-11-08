# AIMS Frontend

This is a standalone React frontend for the AIMS (Autonomous Inventory Management System) project.

## Tech Stack

- React 18
- TypeScript
- Vite
- React Router
- Tailwind CSS
- Radix UI Components

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
frontend/
├── src/
│   ├── components/      # React components
│   ├── pages/          # Page components
│   ├── lib/            # Utility functions
│   ├── hooks/          # Custom React hooks
│   ├── App.tsx         # Main app component
│   ├── main.tsx        # Entry point
│   └── index.css       # Global styles
├── public/             # Static assets
└── package.json
```

## API Configuration

The frontend expects the backend API to be running on `http://localhost:5000`. The Vite dev server proxies `/api` requests to the backend.

To change the API URL, modify `vite.config.ts`:

```typescript
server: {
  proxy: {
    '/api': {
      target: 'http://your-backend-url:port',
      changeOrigin: true,
    },
  },
}
```

## Features

- Landing page with product overview
- Real-time inventory dashboard
- KPI metrics display
- Test detection interface
- Responsive design

## Development Notes

- The app uses Vite for fast development and building
- Tailwind CSS for styling with custom design system
- React Router for client-side routing
- TypeScript for type safety
