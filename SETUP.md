# Expense Tracker - Setup Guide

## Environment Variables

| Variable | Value | Purpose |
|----------|-------|---------|
| `DATABASE_URL` | `file:./dev.db` | SQLite database file path |

## Setup Steps

### Step 1: Navigate to project
```bash
cd ~/test-apps/expense-tracker
```

### Step 2: Create `.env` file
```bash
cat > .env << 'EOF'
DATABASE_URL="file:./dev.db"
EOF
```

### Step 3: Install dependencies
```bash
npm install
```

### Step 4: Generate Prisma client & create database
```bash
npx prisma generate && npx prisma db push
```

### Step 5: Start development server
```bash
npm run dev
```

### Step 6: Open browser
```
http://localhost:3000
```

## Testing Checklist

Once running, verify these features:

- [ ] Dashboard loads at `/`
- [ ] Can add a category at `/categories`
- [ ] Can add an expense at `/expenses/new`
- [ ] Expense appears in list at `/expenses`
- [ ] Dashboard shows spending summary
- [ ] Charts render in `/reports`
- [ ] CSV export works at `/settings`
- [ ] Mobile responsive (resize browser)

## Troubleshooting

### "Cannot find module '@prisma/client'"
Run `npx prisma generate` to generate the Prisma client.

### "Database does not exist"
Run `npx prisma db push` to create the SQLite database.

### Port 3000 already in use
Either stop the other process or run `npm run dev -- -p 3001` to use a different port.
