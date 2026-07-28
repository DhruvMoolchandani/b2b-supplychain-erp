# ERP-Lite: Multi-Tenant B2B Enterprise Network

ERP-Lite is a persona-based, multi-tenant Enterprise Resource Planning (ERP) platform built with Spring Boot and React. It is designed to support multiple companies (Tenants) on a single database with strict data isolation. 

Depending on a user's role (Factory Manager, Logistics Coordinator, Store Manager, etc.), the platform abstracts data to ensure employees only interact with the information relevant to their job function.

## 🚀 Key Features

- **Multi-Tenant Architecture:** A Super Admin can dynamically onboard new companies (Tenants) into the network.
- **Strict Data Isolation:** Built with Hibernate Filters to ensure tenant data never overlaps.
- **Dynamic Configuration Builder:** Define manufacturing products on-the-fly with custom key-value specifications.
- **Bulk Manufacturing:** Generate hundreds of serialized products instantly.
- **Smart Search Query:** A powerful search bar that queries across abstract JSONB fields instantly.

## 🛠 Tech Stack

- **Frontend:** React, Vite, Zustand
- **Backend:** Java 17, Spring Boot 3, Hibernate / Spring Data JPA
- **Database:** PostgreSQL (with JSONB for dynamic data abstraction)

## 💻 Running Locally

### Prerequisites
- Java 17+
- Node.js 18+
- PostgreSQL running locally on port 5432

### Backend Setup
1. Create a PostgreSQL database named `erp_db`.
2. Navigate to the `backend/` directory.
3. Update `src/main/resources/application.yml` with your local database credentials.
4. Run the backend:
   ```bash
   mvn spring-boot:run
   ```

### Frontend Setup
1. Navigate to the `frontend/` directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open `http://localhost:5173` in your browser. Log in as `SUPER_ADMIN` first to onboard a company!

---
*Note: A secure JWT and Email OTP-based authentication system is currently in development and will be released in the next commit.*
