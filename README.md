# StockHub SMS — Stock Management System
### StockHub Ltd | Kigali, Rwanda

---

## Project Structure

```
sms/
├── backend-project/    Node.js + Express + MySQL API
└── frontend-project/   React + Vite + Tailwind CSS
```

---

## 1. Database Setup

Open MySQL and run:

```sql
source /path/to/backend-project/database.sql
```

This creates the `SMS` database with all tables and sample data.

**Default login:** `admin@stockhub.rw` / `password`

---

## 2. Backend Setup

```bash
cd backend-project
```

Edit `.env` with your MySQL credentials:

```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=SMS
JWT_SECRET=stockhub_secret_2024
```

Start the server:

```bash
npm start
# or for dev with auto-reload:
npm run dev
```

API runs at: **http://localhost:5000**

---

## 3. Frontend Setup

```bash
cd frontend-project
npm install
npm run dev
```

App runs at: **http://localhost:5173**

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET/POST | /api/products | List / Add product |
| GET/POST | /api/warehouses | List / Add warehouse |
| GET/POST/PUT/DELETE | /api/transactions/:id | Full CRUD |
| GET | /api/reports/daily?date= | Daily report |
| GET | /api/reports/weekly | Weekly report |
| GET | /api/reports/monthly?month= | Monthly report |
| GET | /api/reports/stock | Available stock |

---

## ERD Summary

- **users** — id, fullname, email, password, role
- **products** — id, name, category, unit, unit_price, description
- **warehouses** — id, name, location, capacity, manager
- **stock_transactions** — id, product_id, warehouse_id, transaction_type, quantity, unit_price, total_amount (generated), notes, transaction_date
"# sms-project" 
