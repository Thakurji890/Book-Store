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

## Database Schema & Creating Tables

The database uses a **One-to-Many (`1:N`)** relationship between `genres` and `books`:
- One genre can have many books (`books.genre_id` references `genres.id`).
- `ON DELETE SET NULL` ensures that deleting a genre keeps its books in the inventory marked as **Uncategorized** (`genre_id = NULL`).

You can create the database and tables manually in MySQL (create `genres` **before** `books`):

```sql
CREATE DATABASE IF NOT EXISTS bookstore_inventory;
USE bookstore_inventory;

CREATE TABLE IF NOT EXISTS genres (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT
);

CREATE TABLE IF NOT EXISTS books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  author VARCHAR(150) NOT NULL,
  isbn VARCHAR(20) UNIQUE,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
  stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  published_year INT,
  genre_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (genre_id) REFERENCES genres(id) ON DELETE SET NULL
);
```

*(Alternatively, once the database `bookstore_inventory` exists, running `npm run seed` will also create both tables automatically if they do not exist yet.)*

## Setup & Running Locally
1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Create the MySQL database & tables**:
   Run the SQL above in MySQL (or at minimum `CREATE DATABASE bookstore_inventory;`).
3. **Configure environment variables**:
   Copy `.env.example` to `.env` and fill in your MySQL credentials and `ADMIN_PASSWORD`.
4. **Seed sample data** (also creates tables if missing):
   ```bash
   npm run seed
   ```
5. **Start the server**:
   - Development: `npm run dev`
   - Production: `npm start`
   - Visit `http://localhost:3300`
