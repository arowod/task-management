# Task Management System - Frontend

A modern, responsive task management web application built with React, TypeScript, and Tailwind CSS.

## Tech Stack

- **Framework:** React 18
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **HTTP Client:** Axios
- **Date Utilities:** date-fns
- **Testing:** Jest, React Testing Library

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Backend API running on port 3001

## Installation

1. Navigate to the frontend directory:

```bash
cd task-manager-frontend
```

2. Install dependencies:

```bash
npm install
```

3. Install Tailwind CSS v3 (if not already installed):

```bash
npm install -D tailwindcss@3.4.1 postcss autoprefixer
```

4. Create a `.env` file in the project root:

```bash
REACT_APP_API_URL=http://localhost:3001/api
```

5. Ensure Tailwind is configured:

**tailwind.config.js:**

```javascript
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [],
};
```

**postcss.config.js:**

```javascript
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

**src/index.css:**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

## Running the Application

### Development mode

```bash
npm start
```

The application will open at `http://localhost:3000`

### Production build

```bash
npm run build
```

The build output will be in the `build/` directory.

## Testing

### Run all tests once

```bash
npm test
```

## Features

- Create, read, update, and delete tasks
- Filter tasks by status (Pending, In Progress, Completed, Cancelled)
- Sort tasks by due date or creation date
- Responsive design for mobile and desktop
- Real-time form validation
- Overdue task indicators
- User-friendly modal dialogs

## Assumptions

- Backend API is running on `http://localhost:3001/api`
- Port 3000 is available for the development server
- Modern browser with JavaScript enabled
- Internet connection for fetching dependencies
- Backend API is accessible and returns data in the expected format
- CORS is enabled on the backend to allow requests from `http://localhost:3000`
- All required npm packages can be installed without conflicts
