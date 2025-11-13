CREATE TABLE users (
  user_id UUID PRIMARY KEY,
  full_name TEXT,
  email TEXT UNIQUE,
  password TEXT,
  role TEXT CHECK(role IN ('admin','staff'))
  refresh_token TEXT
);


CREATE TABLE clients (
  client_id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  status TEXT DEFAULT 'Active'
);


CREATE TABLE projects (
  project_id UUID PRIMARY KEY,
  client_id UUID NOT NULL REFERENCES clients(client_id) ON DELETE CASCADE,
  project TEXT,
  status TEXT DEFAULT 'In Progress'
);

CREATE TABLE tasks (
  task_id UUID PRIMARY KEY,
  project_id UUID NOT NULL REFERENCES projects(project_id) ON DELETE CASCADE,
  task TEXT NOT NULL,
  project TEXT NOT NULL,
  deadline DATE,
  status TEXT DEFAULT 'Pending'
);