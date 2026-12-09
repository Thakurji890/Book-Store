const poolit = require("../db/db.js");
const {
  isValidAdminPassword,
  parseAndValidateBook,
} = require("../utils/validators.js");

async function fetchGenresList() {
  const [genres] = await poolit.query(
    `SELECT id, name FROM genres ORDER BY name ASC`,
  );
  return genres;
}

exports.getAllBooks = async (req, res) => {
  const searchQuery = (req.query.q || "").trim();
  const genreFilter = (req.query.genre || "").trim();

  try {
    const conditions = [];
    const params = [];

    if (searchQuery) {
      conditions.push("(books.title LIKE ? OR books.author LIKE ?)");
      const likeTerm = `%${searchQuery}%`;
      params.push(likeTerm, likeTerm);
    }

    if (genreFilter === "uncategorized") {
      conditions.push("books.genre_id IS NULL");
    } else if (genreFilter) {
      conditions.push("books.genre_id = ?");
      params.push(Number(genreFilter));
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const [books] = await poolit.query(
      `SELECT books.*, genres.name AS genre_name
       FROM books
       LEFT JOIN genres ON books.genre_id = genres.id
       ${whereClause}
       ORDER BY books.title ASC`,
      params,
    );
    const genres = await fetchGenresList();

    return res.status(200).render("books/index.ejs", {
      title: "Books | Book Store Inventory",
      books,
      genres,
      searchQuery,
      genreFilter,
    });
  } catch (error) {
    console.log("Error fetching books:", error);
    return res.status(500).render("errors/error.ejs", {
      title: "Error | Internal Server Error",
      error: "Failed to fetch books",
    });
  }
};

exports.getBookById = async (req, res) => {
  const id = req.params.id;
  try {
    const sqlQuery = `
      SELECT books.*, genres.name AS genre_name
      FROM books
      LEFT JOIN genres ON books.genre_id = genres.id
      WHERE books.id = ?
    `;
    const [book] = await poolit.query(sqlQuery, [id]);

    if (book.length === 0) {
      return res.status(404).render("errors/404.ejs", {
        title: "404 | Page Not Found",
        description: "Oops! Book not found!",
      });
    }

    return res.status(200).render("books/show.ejs", {
      title: `${book[0].title} | Books`,
      book: book[0],
    });
  } catch (error) {
    console.log("Error fetching book:", error);
    return res.status(500).render("errors/error.ejs", {
      error: "Failed to fetch book",
      title: "Error | Internal Server Error",
    });
  }
};

exports.createBook = async (req, res) => {
  try {
    const genres = await fetchGenresList();

    return res.status(200).render("books/new.ejs", {
      title: "Add New Book | Book Store Inventory",
      genres,
      errors: [],
      oldInput: {},
    });
  } catch (error) {
    console.log("Error loading book form:", error);
    return res.status(500).render("errors/error.ejs", {
      title: "Error | Internal Server Error",
      error: "Failed to load add book form",
    });
  }
};

exports.createBookPost = async (req, res) => {
  const { data, errors } = parseAndValidateBook(req.body);

  try {
    if (errors.length > 0) {
      const genres = await fetchGenresList();
      return res.status(400).render("books/new.ejs", {
        title: "Add New Book | Book Store Inventory",
        genres,
        errors,
        oldInput: req.body,
      });
    }

    await poolit.query(
      `INSERT INTO books (title, author, isbn, published_year, price, stock, genre_id, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.title,
        data.author,
        data.isbn,
        data.published_year,
        data.price,
        data.stock,
        data.genre_id,
        data.description,
      ],
    );

    return res.redirect("/books");
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      const genres = await fetchGenresList();
      return res.status(400).render("books/new.ejs", {
        title: "Add New Book | Book Store Inventory",
        genres,
        errors: ["A book with that ISBN already exists."],
        oldInput: req.body,
      });
    }

    console.log("Error creating book:", error);
    return res.status(500).render("errors/error.ejs", {
      title: "Error | Internal Server Error",
      error: "Failed to create book",
    });
  }
};

exports.editBookGet = async (req, res) => {
  const id = req.params.id;
  try {
    const [[bookRows], genres] = await Promise.all([
      poolit.query("SELECT * FROM books WHERE id = ?", [id]),
      fetchGenresList(),
    ]);

    if (bookRows.length === 0) {
      return res.status(404).render("errors/404.ejs", {
        title: "404 | Page Not Found",
        description: "Oops! Book not found!",
      });
    }

    return res.status(200).render("books/edit.ejs", {
      title: `Edit ${bookRows[0].title} | Books`,
      book: bookRows[0],
      oldInput: bookRows[0],
      genres,
      errors: [],
    });
  } catch (error) {
    console.log("Error loading edit book form:", error);
    return res.status(500).render("errors/error.ejs", {
      title: "Error | Internal Server Error",
      error: "Failed to load edit book form",
    });
  }
};

exports.editBookPost = async (req, res) => {
  const id = req.params.id;
  const { data, errors } = parseAndValidateBook(req.body);
  const passwordOk = isValidAdminPassword(req.body.adminPassword);

  if (!passwordOk) {
    errors.unshift("Incorrect admin password.");
  }

  try {
    const [[existingRows], genres] = await Promise.all([
      poolit.query("SELECT * FROM books WHERE id = ?", [id]),
      fetchGenresList(),
    ]);

    if (existingRows.length === 0) {
      return res.status(404).render("errors/404.ejs", {
        title: "404 | Page Not Found",
        description: "Oops! Book not found!",
      });
    }

    if (errors.length > 0) {
      return res.status(passwordOk ? 400 : 403).render("books/edit.ejs", {
        title: `Edit ${existingRows[0].title} | Books`,
        book: existingRows[0],
        oldInput: req.body,
        genres,
        errors,
      });
    }

    await poolit.query(
      `UPDATE books
       SET title = ?, author = ?, isbn = ?, published_year = ?, price = ?, stock = ?, genre_id = ?, description = ?
       WHERE id = ?`,
      [
        data.title,
        data.author,
        data.isbn,
        data.published_year,
        data.price,
        data.stock,
        data.genre_id,
        data.description,
        id,
      ],
    );

    return res.redirect(`/books/${id}`);
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      const genres = await fetchGenresList();
      return res.status(400).render("books/edit.ejs", {
        title: "Edit Book | Books",
        book: { id, ...req.body },
        oldInput: req.body,
        genres,
        errors: ["Another book with that ISBN already exists."],
      });
    }

    console.log("Error updating book:", error);
    return res.status(500).render("errors/error.ejs", {
      title: "Error | Internal Server Error",
      error: "Failed to update book",
    });
  }
};

exports.deleteBookGet = async (req, res) => {
  const id = req.params.id;
  try {
    const [rows] = await poolit.query(
      `SELECT books.*, genres.name AS genre_name
       FROM books
       LEFT JOIN genres ON books.genre_id = genres.id
       WHERE books.id = ?`,
      [id],
    );
    if (rows.length === 0) {
      return res.status(404).render("errors/404.ejs", {
        title: "404 | Page Not Found",
        description: "Oops! Book not found!",
      });
    }

    return res.status(200).render("books/delete.ejs", {
      title: `Delete ${rows[0].title} | Books`,
      book: rows[0],
      errors: [],
    });
  } catch (error) {
    console.log("Error loading delete book confirmation:", error);
    return res.status(500).render("errors/error.ejs", {
      title: "Error | Internal Server Error",
      error: "Failed to load delete confirmation",
    });
  }
};

exports.deleteBookPost = async (req, res) => {
  const id = req.params.id;
  try {
    const [rows] = await poolit.query(
      `SELECT books.*, genres.name AS genre_name
       FROM books
       LEFT JOIN genres ON books.genre_id = genres.id
       WHERE books.id = ?`,
      [id],
    );
    if (rows.length === 0) {
      return res.status(404).render("errors/404.ejs", {
        title: "404 | Page Not Found",
        description: "Oops! Book not found!",
      });
    }

    if (!isValidAdminPassword(req.body.adminPassword)) {
      return res.status(403).render("books/delete.ejs", {
        title: `Delete ${rows[0].title} | Books`,
        book: rows[0],
        errors: ["Incorrect admin password."],
      });
    }

    await poolit.query("DELETE FROM books WHERE id = ?", [id]);
    return res.redirect("/books");
  } catch (error) {
    console.log("Error deleting book:", error);
    return res.status(500).render("errors/error.ejs", {
      title: "Error | Internal Server Error",
      error: "Failed to delete book",
    });
  }
};
