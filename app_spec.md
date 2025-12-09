# Expense Tracker - Application Specification

## Overview

A modern web application for tracking personal expenses, categorizing spending, and viewing financial summaries. Users can log expenses, manage custom categories, set budgets, and export data.

**Target Users:** Individuals who want to track daily spending and understand their financial habits.

**Core Value:** Simple, fast expense logging with insightful summaries and budget warnings.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite with Prisma ORM
- **Charts**: Recharts
- **Forms**: React Hook Form with Zod validation
- **Icons**: Lucide React

## Architecture

### Data Model

```
Expense {
  id: string (cuid)
  amount: number (decimal, 2 places)
  description: string (max 200 chars)
  category: Category (relation)
  date: DateTime
  notes: string? (optional, max 500 chars)
  createdAt: DateTime
  updatedAt: DateTime
}

Category {
  id: string (cuid)
  name: string (unique, max 50 chars)
  color: string (hex color)
  icon: string (lucide icon name)
  budget: number? (optional monthly budget)
  expenses: Expense[] (relation)
  createdAt: DateTime
}

Budget {
  id: string (cuid)
  month: string (YYYY-MM format)
  totalBudget: number
  createdAt: DateTime
}
```

### Pages

```
/                     → Dashboard (summary + recent expenses)
/expenses             → Expense list with filters
/expenses/new         → Add new expense
/expenses/[id]        → Edit expense
/categories           → Category management
/reports              → Monthly/weekly reports with charts
/settings             → App settings, export data
```

### API Routes

```
POST   /api/expenses         → Create expense
GET    /api/expenses         → List expenses (with filters)
GET    /api/expenses/[id]    → Get single expense
PUT    /api/expenses/[id]    → Update expense
DELETE /api/expenses/[id]    → Delete expense

POST   /api/categories       → Create category
GET    /api/categories       → List categories
PUT    /api/categories/[id]  → Update category
DELETE /api/categories/[id]  → Delete category

GET    /api/reports/summary  → Get spending summary
GET    /api/reports/by-category → Spending by category
GET    /api/exports/csv      → Export expenses as CSV
```

## Features

### P1: Foundation
- Project setup with Next.js, TypeScript, Tailwind
- Prisma schema and SQLite database
- Base layout with navigation
- Basic styling/theme setup

### P2: Category Management
- CRUD for categories
- Default categories (Food, Transport, Entertainment, Bills, Shopping, Health, Other)
- Category colors and icons
- Optional budget per category

### P3: Expense Tracking
- Add expense form with validation
- Expense list with pagination
- Edit/delete expenses
- Filter by date range, category
- Search by description

### P4: Dashboard
- Total spent this month
- Spending by category (pie chart)
- Recent expenses list
- Budget progress bars
- Quick add expense button

### P5: Reports & Analytics
- Monthly summary view
- Weekly breakdown
- Category comparison chart
- Trend over time (line chart)
- Top spending categories

### P6: Budget & Alerts
- Set monthly total budget
- Set per-category budgets
- Visual warnings when approaching limit (80%)
- Alert when over budget

### P7: Data Export
- Export to CSV
- Date range selection for export
- Include all fields option

### P8: Polish & UX
- Loading states
- Empty states
- Error handling
- Mobile responsive
- Keyboard shortcuts (n = new expense)

## UI/UX Requirements

### Design Principles
- Clean, minimal interface
- Fast data entry (< 3 clicks to add expense)
- Clear visual hierarchy
- Mobile-first responsive design

### Color Scheme
- Primary: Blue (#3B82F6)
- Success: Green (#10B981)
- Warning: Yellow (#F59E0B)
- Danger: Red (#EF4444)
- Background: White/Gray (#F9FAFB)

### Key Interactions
- Amount input: Auto-format as currency
- Date picker: Default to today
- Category: Dropdown with color indicators
- Quick actions: Swipe to delete on mobile

## Success Criteria

1. User can add an expense in under 10 seconds
2. Dashboard loads in under 2 seconds
3. All forms have proper validation with clear error messages
4. Charts render correctly with real data
5. CSV export produces valid, importable file
6. Works on mobile devices (responsive)
7. No console errors in production

## Non-Goals (Out of Scope)

- User authentication (single user for V1)
- Cloud sync
- Receipt photo upload
- Recurring expenses
- Multiple currencies
- Bank account integration
