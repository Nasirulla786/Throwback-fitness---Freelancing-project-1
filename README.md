# Throwback Fitness

Gym Management, Membership & Supplement E-Commerce Platform (MERN Stack).

## Repository Structure

- `client/` — React + TypeScript + Vite + Tailwind CSS + shadcn/ui + Redux Toolkit + React Router + Axios + React Hook Form + Zod
- `server/` — Node.js + Express + MongoDB/Mongoose + Zod
- `docs/` — Product, architecture, database, API, payment flow, and implementation documentation
- `design/` — Staging directory for extracted Google Stitch UI/UX files and assets

## Setup Instructions

### 1. Environment Variables

Copy the example environment files and configure your local values:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

### 2. Install Dependencies

```bash
npm --prefix server install
npm --prefix client install
```

### 3. Run Development Servers

Start the backend API (`http://localhost:5000`):

```bash
npm --prefix server run dev
```

Start the frontend app (`http://localhost:5173`):

```bash
npm --prefix client run dev
```

### 4. Health Checks

- **Backend:** `GET http://localhost:5000/api/v1/health`
- **Frontend:** Open `http://localhost:5173` (displays frontend status and queries `/api/v1/health`)
