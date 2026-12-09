# Book Store Inventory Application

An inventory management web application for a bookstore, built with **Node.js, Express, EJS, and MySQL**.

## Features
- **Dashboard (`GET /`)**: Overview of total book titles, total stock, genre count, low-stock count, and recently added books.
- **Genres CRUD (`/genres`)**: Browse genres with book counts, inspect books in a genre, create genres, and edit or delete genres (`ON DELETE SET NULL` keeps books as *Uncategorized*).
- **Books CRUD (`/books`)**: Browse, search by title/author, filter by genre, view book details, add books, and edit or delete books.
- **Admin Password Protection**: Destructive actions (editing and deleting genres or books) require `ADMIN_PASSWORD`.
- **Database Seeding (`npm run seed`)**: Creates tables if needed and populates sample genres and books.

## Prerequisites
- Node.js (v18+ recommended for `node --watch`)
- MySQL 8.0+

## Setup & Running Locally
1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Create the MySQL database**:
   ```sql
   CREATE DATABASE bookstore_inventory;
   ```
3. **Configure environment variables**:
   Copy `.env.example` to `.env` and fill in your MySQL credentials and `ADMIN_PASSWORD`.
4. **Create tables & seed sample data**:
   ```bash
   npm run seed
   ```
5. **Start the server**:
   - Development: `npm run dev`
   - Production: `npm start`
   - Visit `http://localhost:3300`
