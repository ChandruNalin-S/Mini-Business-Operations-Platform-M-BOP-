🧩 Mini Business Operations Platform (M-BOP)

A full-stack web application for managing clients, projects, and tasks with secure authentication, role-based access, and dashboard metrics.
Built using React, TailwindCSS, Context API, Node.js, Express, Jwt Auth and PostgreSQL (Neon DB).

🏗️ Tech Stack
🖥️ Frontend

⚛️ React.js (Vite)

🎨 TailwindCSS

🧠 Context API for global state management

🔄 Axios for API requests

🧭 React Router DOM for routing

⚙️ Backend

🟢 Node.js

🚀 Express.js

🔐 JWT Authentication

🧂 bcrypt for password hashing

🗃️ PostgreSQL (hosted on Neon)

🧰 pg Node client for database queries

🔑 Core Features
👤 Authentication & Roles

Secure JWT-based authentication

Role-based access:

Admin: can manage (add/edit/delete) clients, projects, and tasks

Staff: can view and update their own tasks only

👥 Client Management

Create, update, view, and delete client records

Client status tracking (New → Active → Paused → Closed)

📁 Project & Task Management

Each client can have multiple projects

Each project can include multiple tasks

Perform CRUD operations on both

📊 Dashboard

View overall stats:

Active Clients

Projects In Progress

Pending / Completed Tasks

💡 Other Highlights

Fully responsive (desktop + mobile)

Uses Context API for authentication state

Centralized Axios instance for API communication

Error handling and user-friendly feedback messages

.env configuration for secure environment variables

🧠 Architecture Overview
Frontend (React + Tailwind + Context)
        │
        │ Axios HTTP Requests
        ▼
Backend (Node.js + Express + JWT)
        │
        ▼
Database (PostgreSQL on Neon Cloud)

🧾 Environment Variables

Create a .env file in your backend folder:

PORT=3000
DATABASE_URL=your_neon_postgres_connection_url
JWT_SECRET=your_jwt_secret_key

🧑‍💻 Local Development Setup
🖥️ Frontend
cd M_BOP/FrontEnd 
npm install
npm run dev


App will start at:
👉 http://localhost:5173

⚙️ Backend
cd BackEnd
npm install
npm run dev || nodemon index.js (install nodemon -g globally)


API will run at:
👉 http://localhost:3000/api

## 🖼️ Screenshots

### 🏠 Dashboard
![Dashboard Page](./screenshots/dashboard.png)

### 👥 Clients Page
![Clients Page](./screenshots/clients.png)

### 📁 Projects Page
![Projects Page](./screenshots/projects.png)

### ✅ Tasks Page
![Tasks Page](./screenshots/tasks.png)