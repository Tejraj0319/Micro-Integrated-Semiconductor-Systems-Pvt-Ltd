# Order Management API

![Node.js](https://img.shields.io/badge/Node.js-18%2B-brightgreen) ![Express](https://img.shields.io/badge/Express-4.x-lightgrey) ![MySQL](https://img.shields.io/badge/MySQL-8.x-blue)

An Express.js REST API to manage users and orders. Built with Node.js and MySQL, the service validates input, performs transactional order creation (with user resolution), and exposes endpoints to create and fetch orders.

Table of contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Running the Project](#running-the-project)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Project Architecture](#project-architecture)
- [Error Handling](#error-handling)
- [Validation Rules](#validation-rules)
- [Assumptions](#assumptions)
- [Future Improvements](#future-improvements)
- [API Testing](#api-testing)
- [Author](#author)

Overview

This project implements a RESTful API for basic order management: creating orders (with line items) and retrieving order details. It demonstrates best practices such as request validation, structured responses, centralized error handling, database transactions, and an MVC-style separation of concerns.

Features

- Create orders (with multiple items) and fetch order details.
- Input validation using `Joi`.
- MySQL persistence with `mysql2` and a connection pool.
- Transactional order creation with rollback on failure.
- Centralized error handling and structured API responses.
- Clear MVC-style project structure (controllers, services, repositories).
- Environment configuration using `.env`.

Note: The codebase currently implements create and read (single) operations for orders. Update and delete (full CRUD) endpoints are not implemented in this repository.

Tech Stack

- Node.js
- Express.js
- MySQL
- mysql2
- dotenv
- nodemon (dev)

Folder structure

The tree below was generated from the repository contents:

.
├─ .eslintrc.json
├─ .gitignore
├─ .prettierrc
├─ package-lock.json
├─ package.json
├─ README.md
├─ database
│ └─ schema.sql
└─ src
├─ app.js
├─ server.js
├─ config
│ └─ db.js
├─ controllers
│ ├─ order.controller.js
│ └─ user.controller.js
├─ middlewares
│ ├─ error.middleware.js
│ ├─ notFound.middleware.js
│ └─ validate.middleware.js
├─ repositories
│ ├─ order.repository.js
│ └─ user.repository.js
├─ routes
│ ├─ order.routes.js
│ └─ user.routes.js
├─ services
│ ├─ order.service.js
│ └─ user.service.js
├─ utils
│ ├─ ApiError.js
│ ├─ ApiResponse.js
│ └─ asyncHandler.js
└─ validators
├─ order.validator.js
└─ user.validator.js

Installation

1. Clone the repository:
   bash
   git clone <repo-url>
   cd backend_task

2. Install dependencies:
   bash
   npm install

3. Configure environment variables (see next section).

4. Create/import the database (see Database Setup).

5. Start the server in development mode:
   bash
   npm run dev

Environment Variables

Create an `.env` file in the project root. Example (`.env.example`):
env

# Server

PORT=5001

# MySQL

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=order_management

Save this as `.env` and adjust values for your environment.

Database Setup

The canonical schema is in [database/schema.sql](database/schema.sql). To create the database and tables:
bash

# Log into mysql and source the file

mysql -u root -p < database/schema.sql

# or from within mysql client

mysql> SOURCE path/to/database/schema.sql;

The schema creates three tables: `users`, `orders`, and `order_items` with appropriate foreign keys and indexes.

Running the Project

Start the app in development with autoreload:
bash
npm run dev

Production start:
bash
npm start

Default port: `5001` (override with `PORT` in `.env`).

API Documentation

Base URL: `http://localhost:5001/api/v1`

The routes implemented in this codebase are:

1. Create Order

- HTTP Method: POST
- URL: `/api/v1/orders`
- Description: Create an order. The endpoint will resolve the user (find by email/mobile or create), insert the order and its items inside a DB transaction, and return a summary.
- Request body (application/json):
  json
  {
  "user": {
  "full_name": "Alice Example",
  "email": "alice@example.com",
  "mobile": "9876543210"
  },
  "order": {
  "order_date": "2026-07-06",
  "items": [
  { "product_name": "Widget A", "quantity": 2, "price": 9.99 }
  ]
  }
  }

- URL parameters: none
- Query parameters: none
- Success response (201):
  json
  {
  "success": true,
  "message": "Order created successfully",
  "data": {
  "order_id": 10,
  "user_id": 1,
  "total_amount": 19.98,
  "total_items": 1
  }
  }

- Error responses:
  - 400 Validation failed (bad request) — described below.
  - 500 Internal server error (database or unexpected failure).

- Validation rules (see `src/validators/order.validator.js`):
  - `user.full_name`: required string
  - `user.email`: required, valid email
  - `user.mobile`: required, 10 digits
  - `order.order_date`: required date
  - `order.items`: array, min 1
  - item: `product_name` required, `quantity` integer > 0, `price` > 0
  - duplicate `product_name` within same order is rejected

Files: [src/routes/order.routes.js](src/routes/order.routes.js), [src/controllers/order.controller.js](src/controllers/order.controller.js), [src/services/order.service.js](src/services/order.service.js)

2. Get Order by ID

- HTTP Method: GET
- URL: `/api/v1/orders/:id`
- Description: Fetch an order with related user and items.
- URL Parameters:
  - `id` (integer) — order id
- Success response (200):
  json
  {
  "success": true,
  "message": "Order fetched successfully",
  "data": {
  "user": { "user_id": 1, "full_name": "Alice", "email": "alice@example.com", "mobile": "9876543210", "status": "Active" },
  "order": { "order_id": 10, "order_date": "2026-07-06", "total_amount": 39.97 },
  "items": [ { "item_id": 1, "product_name": "Widget A", "quantity": 2, "price": 9.99 } ]
  }
  }

- Error responses:
  - 404 if order not found
  - 500 for unexpected errors

Files: [src/routes/order.routes.js](src/routes/order.routes.js), [src/controllers/order.controller.js](src/controllers/order.controller.js), [src/repositories/order.repository.js](src/repositories/order.repository.js)

3. Validate User (standalone)

- HTTP Method: POST
- URL: `/api/v1/users/validate`
- Description: Validate a user payload (checks for duplicate email/mobile and schema constraints). Useful for client-side validation prior to creating orders.
- Request body (application/json):
  json
  {
  "full_name": "Alice Example",
  "email": "alice@example.com",
  "mobile": "9876543210",
  "status": "Active"
  }

- Success response (200):
  json
  { "success": true, "message": "User validation successful", "data": {} }

- Error responses:
  - 400 validation errors (e.g., email already exists, mobile exists, invalid format)

Files: [src/routes/user.routes.js](src/routes/user.routes.js), [src/controllers/user.controller.js](src/controllers/user.controller.js), [src/services/user.service.js](src/services/user.service.js)
-

Database Schema

The `database/schema.sql` file defines three tables:

- `users`
  - `user_id` INT PRIMARY KEY AUTO_INCREMENT
  - `full_name`, `email` (UNIQUE), `mobile` (UNIQUE)
  - `status` ENUM('Active','Inactive')
  - timestamps and indexes on `email` and `status`

- `orders`
  - `order_id` INT PRIMARY KEY AUTO_INCREMENT
  - `user_id` INT (FK → `users.user_id`)
  - `order_date`, `total_amount`
  - timestamps and indexes on `user_id` and `order_date`

- `order_items`
  - `item_id` INT PRIMARY KEY AUTO_INCREMENT
  - `order_id` INT (FK → `orders.order_id`)
  - `product_name`, `quantity`, `price`
  - indexes on `order_id` and `product_name`

Relationships:

- One `user` → many `orders` (ON DELETE CASCADE)
- One `order` → many `order_items` (ON DELETE CASCADE)

Project Architecture

This repository follows a lightweight MVC-inspired pattern:

- Controllers (`src/controllers`): handle incoming requests, call services, and return responses.
- Services (`src/services`): contain business logic and coordinate transactions and repository calls.
- Repositories (`src/repositories`): database access using prepared statements via `mysql2`.
- Routes (`src/routes`): define endpoint paths and attach validators and controllers.
- Validators (`src/validators`): `Joi` schemas and custom validation rules.
- Middlewares (`src/middlewares`): centralized error handler and 404 handler.
- Utils (`src/utils`): helper classes (`ApiError`, `ApiResponse`, `asyncHandler`).

Error handling

Errors are normalized using `ApiError` and returned using `ApiResponse.error()` from `src/middlewares/error.middleware.js`.

Standard error format:
json
{
"success": false,
"message": "<human-friendly message>",
"errors": ["optional list of validation or detail strings"]
}

HTTP status codes used:

- 200 — OK (successful GET/validation)
- 201 — Created (successful POST that created resources)
- 400 — Bad Request (validation or business rule failures)
- 404 — Not Found (resource missing)
- 500 — Internal Server Error (unexpected failures)

Validation Rules

Validation is enforced by `Joi` schemas in `src/validators`:

- `user.validator.js`
  - `full_name`: required string
  - `email`: required, valid email
  - `mobile`: required, 10-digit string (regex ^[0-9]{10}$)
  - `status`: optional, must be `Active` or `Inactive` if provided

- `order.validator.js`
  - `user`: object with `full_name`, `email`, `mobile` (same rules as above)
  - `order.order_date`: required date
  - `order.items`: array of at least one item
  - item: `product_name` required, `quantity` integer > 0, `price` > 0
  - business rule: duplicate `product_name` in the same order is rejected

Additionally, `user.service.js` checks for uniqueness of email and mobile and enforces that if `status` is provided it must be `Active`.
