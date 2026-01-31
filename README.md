# Expense Tracker

A full-featured expense management system built with Next.js and Express.js. Supports multi-user access with role-based permissions, budget tracking, detailed reporting, and an admin panel for organization-wide management.

## Tech Stack

**Frontend**
- Next.js 15.1 (App Router)
- Tailwind CSS 4.0
- Radix UI primitives
- Recharts for data visualization
- SWR for data fetching and caching
- Lucide React icons

**Backend**
- Express.js 4.21
- Sequelize 6.37 ORM
- MySQL database
- JWT authentication with HTTP-only cookies
- Nodemailer for transactional emails

## Features

### Authentication & Security
- JWT-based authentication with secure HTTP-only cookies (7-day expiry)
- Email-based user invitation system
- Password reset via time-limited email tokens (1-hour expiry)
- Password complexity enforcement (min 8 chars, uppercase, lowercase, number)
- Bcrypt password hashing (12 rounds)
- Rate limiting on auth routes (20 requests per 15 minutes)
- Helmet HTTP security headers
- CORS configuration
- Role-based access control (Admin / User)

### Expense Management
- Create, edit, and delete expenses
- Categorize expenses with categories and subcategories
- Payment mode tracking (Cash, Card, UPI, Bank Transfer)
- Invoice/receipt image upload (JPEG, PNG, GIF, WebP — max 5 MB)
- Advanced filtering by date range, category, subcategory, and payment mode
- Sortable columns and pagination
- Expense description and notes

### Budget Management
- Set monthly spending limits per category or subcategory
- Real-time budget status tracking with percentage indicators
- Budget status levels: OK, Warning (80%+), Exceeded (100%+)
- Pre-expense budget check — warns before exceeding a limit
- Create, update, and delete budgets

### Dashboard
- Current month summary cards (total spent, expense count, average, max, min)
- Budget overview with visual status indicators
- Monthly spending trend chart (last 12 months)
- Recent expenses widget (last 5 entries)
- Quick-add expense shortcut

### Reports & Analytics
- Custom date range selection
- Summary statistics (total, count, average, max, min)
- Category breakdown (pie/bar chart)
- Payment mode breakdown (pie chart)
- Monthly spending trend (line chart)
- Daily spending trend chart
- Detailed category breakdown table
- Item-wise expense listing with filters, sorting, and pagination

### Admin Panel
- **User Management** — Invite users via email, activate/deactivate accounts, resend invitations
- **Category Management** — Create, edit, reorder, and enable/disable categories and subcategories
- **Organization Expenses** — View all expenses across all users
- **Organization Reports** — All report types with organization-wide data and per-user breakdown

### Email Notifications
- User invitation emails with set-password link (valid 7 days)
- Password reset emails with secure token (valid 1 hour)
- HTML email templates
- Configurable SMTP (Gmail supported)

### File Uploads
- Invoice/receipt image attachments on expenses
- Supported formats: JPEG, PNG, GIF, WebP
- 5 MB size limit
- UUID-based unique filenames
- Automatic cleanup on expense update or deletion

## Database Schema

| Table | Description |
|---|---|
| `users` | User accounts, roles, status, invitation/reset tokens |
| `expenses` | Expense records with category, payment mode, invoice path |
| `categories` | Main expense categories with sort order and active status |
| `subcategories` | Subcategories linked to parent categories |
| `category_budgets` | Monthly budget limits per user per category/subcategory |

### Seed Data
- 9 default categories: Food & Dining, Transport, Utilities, Housing, Shopping, Healthcare, Entertainment, Education, Other
- 32 subcategories distributed across all categories
- Admin user created from environment variables

## Project Structure

```
expense-tracker/
├── package.json              # Root workspace config
├── backend/
│   ├── package.json
│   ├── migrations/           # Sequelize database migrations
│   ├── seeders/              # Seed data (categories, admin user, demo expenses)
│   ├── templates/            # HTML email templates
│   ├── uploads/              # Uploaded invoice images
│   └── src/
│       ├── server.js         # Express app entry point
│       ├── config/           # Database, mail, and env configuration
│       ├── controllers/      # Route handlers (auth, expense, budget, report, user, category, admin)
│       ├── middleware/        # Auth, RBAC, file upload, validation, error handler
│       ├── models/           # Sequelize models (User, Expense, Category, Subcategory, CategoryBudget)
│       ├── routes/           # Express route definitions
│       ├── services/         # Business logic layer
│       ├── utils/            # Constants and helpers
│       └── validations/      # Input validation schemas
└── frontend/
    ├── package.json
    ├── next.config.mjs       # API proxy and upload rewrites
    ├── app/                  # Next.js App Router pages
    │   ├── (auth)/           # Login, set-password, forgot/reset-password
    │   ├── (dashboard)/      # Dashboard, expenses, budgets, reports, profile
    │   └── (admin)/          # Admin users, categories, expenses, reports
    ├── components/           # Reusable UI and feature components
    ├── context/              # Auth context provider
    ├── hooks/                # Custom React hooks
    └── lib/                  # API client and utilities
```

## Getting Started

### Prerequisites
- Node.js 18+
- MySQL 8+

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/expense-tracker.git
cd expense-tracker
```

### 2. Install dependencies

The project uses npm workspaces — a single install from the root covers both frontend and backend.

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the `backend/` directory:

```env
PORT=5001
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=3306
DB_NAME=expense_tracker
DB_USER=root
DB_PASSWORD=

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRES_IN=7d

# Frontend URL (used in email links)
FRONTEND_URL=http://localhost:3000

# Mail (SMTP)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=your-email@gmail.com
MAIL_PASSWORD=your-app-password
MAIL_FROM=Expense Tracker <noreply@expensetracker.com>

# Default Admin Account
ADMIN_EMAIL=admin@expensetracker.com
ADMIN_NAME=Admin User
ADMIN_PASSWORD=Admin@123
```

### 4. Set up the database

Create the MySQL database, then run migrations and seeders:

```bash
npm run migrate
npm run seed
```

To undo migrations or seeds:

```bash
npm run migrate:undo
```

### 5. Start development servers

Run both frontend and backend concurrently:

```bash
npm run dev
```

Or start them individually:

```bash
npm run dev:backend    # Backend on http://localhost:5001
npm run dev:frontend   # Frontend on http://localhost:3000
```

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | User login |
| POST | `/api/auth/logout` | User logout |
| POST | `/api/auth/set-password` | Set password from invitation |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Reset password with token |
| GET | `/api/auth/me` | Get current user profile |
| PUT | `/api/auth/change-password` | Change password |

### Expenses
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/expenses` | List expenses (filtered, paginated) |
| GET | `/api/expenses/:id` | Get single expense |
| POST | `/api/expenses` | Create expense (multipart/form-data) |
| PUT | `/api/expenses/:id` | Update expense |
| DELETE | `/api/expenses/:id` | Delete expense |

### Categories
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/categories` | Get all categories |
| GET | `/api/categories/all` | Get categories with subcategories |
| GET | `/api/categories/:id/subcategories` | Get subcategories |

### Budgets
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/budgets` | List user budgets |
| GET | `/api/budgets/status` | Current month budget status |
| GET | `/api/budgets/check` | Check if expense exceeds budget |
| POST | `/api/budgets` | Create or update budget |
| PUT | `/api/budgets/:id` | Update budget limit |
| DELETE | `/api/budgets/:id` | Delete budget |

### Reports
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/reports/summary` | Summary statistics |
| GET | `/api/reports/by-category` | Category breakdown |
| GET | `/api/reports/by-payment-mode` | Payment mode breakdown |
| GET | `/api/reports/monthly-trend` | Monthly spending trend |
| GET | `/api/reports/daily-trend` | Daily spending trend |
| GET | `/api/reports/category-detail` | Detailed category breakdown |
| GET | `/api/reports/itemwise` | Item-wise expense listing |

### Admin — Users
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users` | List all users |
| POST | `/api/users/invite` | Invite new user |
| PATCH | `/api/users/:id/activate` | Activate user |
| PATCH | `/api/users/:id/deactivate` | Deactivate user |
| PATCH | `/api/users/:id/resend-invite` | Resend invitation |

### Admin — Categories
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/categories` | List categories |
| POST | `/api/admin/categories` | Create category |
| PUT | `/api/admin/categories/:id` | Update category |
| PUT | `/api/admin/categories/reorder` | Reorder categories |
| PATCH | `/api/admin/categories/:id/toggle-active` | Toggle category status |
| POST | `/api/admin/categories/:categoryId/subcategories` | Create subcategory |
| PUT | `/api/admin/subcategories/:id` | Update subcategory |
| PATCH | `/api/admin/subcategories/:id/toggle-active` | Toggle subcategory status |

### Admin — Expenses & Reports
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/expenses` | View all users' expenses |
| GET | `/api/admin/reports/*` | Organization-wide reports (same endpoints as user reports) |

## License

MIT
