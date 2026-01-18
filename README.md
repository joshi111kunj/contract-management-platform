# ContractHub – Contract Management Platform

## Overview

ContractHub is a web-based contract management platform designed to help users create, manage, and track contracts and contract blueprints efficiently. The application provides a clean dashboard interface to monitor contract status, view recent contracts, and manage contract-related workflows in an organized manner.

This project focuses on building a modern, scalable frontend using contemporary web technologies with a component-based architecture.

---

## Tech Stack (Chosen & Justified)

* **React (with TypeScript)**
  Used for building a modular, component-driven user interface with type safety, improved maintainability, and fewer runtime errors.

* **Vite**
  Chosen as the build tool for its fast development server, quick hot-module replacement, and optimized production builds.

* **Tailwind CSS**
  Used for rapid UI development with utility-first styling, ensuring consistent design and responsiveness without writing large custom CSS files.

* **shadcn/ui**
  Provides accessible, reusable UI components that integrate seamlessly with Tailwind CSS, improving development speed and UI consistency.

---

## Setup Instructions

Follow the steps below to run the project locally:

### Prerequisites

* Node.js (v18 or later recommended)
* npm (comes with Node.js)

### Steps

```bash
# Clone the repository
git clone https://github.com/joshi111kunj/contract-management-platform

# Navigate into the project folder
cd contract-canvas-main

# Install dependencies
npm install

# Start the development server
npm run dev
```

After running the above commands, open the browser and navigate to:

```
http://localhost:8080
```

---

## Architecture & Design Decisions

### Frontend Architecture

* The project follows a **component-based architecture** using React.
* UI elements such as dashboards, tables, cards, and navigation are split into reusable components.
* Application state is managed locally at the component level to keep the architecture simple and readable.

### Design Decisions

* **Separation of concerns**: UI components, layout components, and utility logic are kept separate to improve readability and maintainability.
* **Scalability**: The structure allows easy integration of backend services (authentication, APIs, databases) in future phases.
* **Responsiveness**: Tailwind CSS ensures the UI adapts well across different screen sizes.
* **Accessibility**: shadcn/ui components follow accessible design patterns.

---

## Assumptions

* The current version is focused on frontend functionality and UI behavior.
* Data shown on the dashboard is assumed to be static or mock data for demonstration purposes.
* User authentication and role-based access control are considered future enhancements.

---

## Limitations

* No backend integration is implemented in the current version.
* Contract data is not persisted across sessions.
* Advanced features such as real-time updates, notifications, and audit logs are not included.
* Deployment configuration is not included as part of this phase.

---

## Future Enhancements

* Backend integration (Firebase / Supabase / REST APIs)
* User authentication and authorization
* Persistent database storage
* Role-based access control
* Contract versioning and audit history
* Deployment to a cloud platform (Vercel / Netlify)

---

## Author

**Kunjal Joshi**

