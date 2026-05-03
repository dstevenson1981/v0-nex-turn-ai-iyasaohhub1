# Northwind Apparel Support Agent

Training build for a post-purchase customer support agent. The app teaches Claude tool use, identity verification, confirmation before state-changing actions, and rendering tool results as UI cards.

## Run locally

```bash
npm install
ANTHROPIC_API_KEY=your_key npm run dev
```

Open `http://localhost:3000`.

## Demo orders

- `NW-1001` / `mia@example.com` - in transit tracking
- `NW-1002` / `rowan@example.com` - delivered, return eligible
- `NW-1004` / `diego@example.com` - delivered damaged replacement
- `NW-1005` / `nora@example.com` - outside return window
- `NW-1006` / `oliver@example.com` - final sale
- `NW-1010` / `imani@example.com` - delivered, size exchange

All order data lives in `lib/mock-data.ts`; there is no database or auth.
