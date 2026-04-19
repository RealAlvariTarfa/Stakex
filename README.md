# StakeX - Cryptocurrency Staking Platform

StakeX is a full-stack cryptocurrency staking platform built with Next.js 14, TypeScript, and PostgreSQL. It features real-time blockchain monitoring, JWT authentication, and a dark-themed UI.

## Features

- User authentication with email/password
- Multi-asset deposit support (BTC, ETH, SOL, USDT, USDC)
- Real-time blockchain verification
- Staking pools with configurable APY
- Live price ticker and portfolio tracking
- Transaction history and admin panel

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, Shadcn/UI
- **Backend**: Next.js API Routes + Node.js WebSocket server
- **Database**: PostgreSQL with Prisma ORM
- **Charts**: Chart.js with react-chartjs-2
- **Auth**: NextAuth.js (email + password, JWT sessions)
- **Blockchain APIs**: Blockstream (BTC), Alchemy (ETH/ERC-20), Solana Web3.js (SOL)

## Setup Instructions

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up the database**
   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Fill in the required API keys and database URL.

4. **Start the Next.js development server**
   ```bash
   npm run dev
   ```
   The app will be available at http://localhost:3000

5. **Start the blockchain watcher** (in a separate terminal)
   ```bash
   npm run watcher
   ```

6. **Start the WebSocket server** (in a separate terminal)
   ```bash
   npm run ws
   ```
   The WebSocket server runs on port 3001

## Environment Variables

- `DATABASE_URL`: PostgreSQL connection string
- `NEXTAUTH_SECRET`: Secret for NextAuth.js
- `ALCHEMY_API_KEY`: API key for Alchemy (ETH monitoring)
- `COINGECKO_API_URL`: CoinGecko API URL for prices
- `ADMIN_SECRET`: Password for admin panel access
- `NEXT_PUBLIC_WS_URL`: WebSocket server URL

## Database Schema

The application uses Prisma with the following main models:
- `User`: User accounts with balances
- `Deposit`: Deposit transactions
- `Stake`: Staking positions
- `Pool`: Staking pools
- `PriceSnapshot`: Price history

## Project Structure

```
stakex/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Authentication pages
│   ├── dashboard/         # Main dashboard
│   ├── admin/             # Admin panel
│   └── api/               # API routes
├── components/            # Reusable UI components
├── config/                # Configuration files
├── lib/                   # Utility libraries
├── server/                # Background services
└── prisma/                # Database schema and seeds
```

## Admin Panel

Access the admin panel at `/admin` with the `ADMIN_SECRET` environment variable. The admin panel allows:
- Viewing all users and their balances
- Managing deposit statuses
- Editing staking pool configurations
