# AI Bank History

Read-only access to bank accounts via PSD2 API (Swedbank, LHV) for Estonia.

## Features

- Read account balances
- Fetch transaction history
- Support for multiple banks via GoCardless (Nordigen) API
- TypeScript implementation

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy `.env.example` to `.env` and fill in your credentials:
```bash
cp .env.example .env
```

3. Get GoCardless API credentials:
   - Register at https://bankaccountdata.gocardless.com/
   - Create a new application
   - Copy Secret ID and Secret Key to `.env`

4. Run in development mode:
```bash
npm run dev
```

## API Endpoints

- `GET /health` - Health check
- `POST /auth/token` - Get access token
- `GET /accounts` - List connected accounts
- `GET /accounts/:id/balance` - Get account balance
- `GET /accounts/:id/transactions` - Get account transactions

## Architecture

```
src/
├── index.ts          # Entry point
├── config.ts         # Configuration and env vars
├── gocardless/
│   ├── client.ts     # GoCardless API client
│   ├── auth.ts       # Authentication
│   └── types.ts      # TypeScript types
└── routes/
    ├── health.ts     # Health check endpoint
    └── accounts.ts   # Account-related endpoints
```

## License

MIT
