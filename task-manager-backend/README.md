# Task Management System - Backend API

A RESTful API for managing tasks, built with Node.js, Express, TypeScript, Prisma, and PostgreSQL.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Testing:** Jest, Supertest

## Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

1. Navigate to the backend directory:

```bash
cd task-manager-backend
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the project root:

```bash
DATABASE_URL="postgresql://username:password@localhost:5432/task_manager?schema=public"
PORT=3001
NODE_ENV=development
```

4. Set up the database:

```bash
# Generate Prisma Client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# (Optional) Open Prisma Studio to view data
npm run prisma:studio
```

## Running the Application

### Development mode

```bash
npm run dev
```

The API will be available at `http://localhost:3001`

### Production mode

```bash
npm run build
npm start
```

## Testing

### Run all tests

```bash
npm test
```

## API Endpoints

### Health Check

```
GET /health
```

### Create Task

```
POST /api/tasks
Content-Type: application/json

{
  "title": "Complete documentation",
  "description": "Write comprehensive docs",
  "status": "PENDING",
  "dueDate": "2025-12-31T23:59:59Z"
}
```

### Get All Tasks

```
GET /api/tasks
```

### Get Task by ID

```
GET /api/tasks/:id
```

### Update Task

```
PUT /api/tasks/:id
Content-Type: application/json

{
  "status": "IN_PROGRESS"
}
```

### Delete Task

```
DELETE /api/tasks/:id
```

## Task Status Values

- `PENDING` - Task not started
- `IN_PROGRESS` - Task currently being worked on
- `COMPLETED` - Task finished
- `CANCELLED` - Task cancelled

## Assumptions

- PostgreSQL is installed and running locally
- Database credentials are configured in the `.env` file
- Port 3001 is available for the API server
- Node.js and npm are properly installed
- User has permissions to create and modify PostgreSQL databases
