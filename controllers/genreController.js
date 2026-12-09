const poolit = require("../db/db.js");
const {
  isValidAdminPassword,
  parseAndValidateGenre,
} = require("../utils/validators.js");

exports.getAllGenres = async (req, res) => {
  try {
    const [genres] = await poolit.query(
      `SELECT genres.id, genres.name, genres.description, COUNT(books.id) AS book_count
       FROM genres
       LEFT JOIN books ON genres.id = books.genre_id
       GROUP BY genres.id
       ORDER BY genres.name ASC`,
    );
    return res.status(200).render("genres/index.ejs", {
      genres,
      title: "Genres | Book Store Inventory",
    });
  } catch (error) {
    console.log("Error fetching genres:", error);
    return res.status(500).render("errors/error.ejs", {
      error: "Failed to fetch genres",
      title: "Error | Internal Server Error",
    });
  }
};

exports.getGenreById = async (req, res) => {
  const id = req.params.id;

  try {
    const [genresRow] = await poolit.query(
      "SELECT * FROM genres WHERE id = ?",
      [id],
    );

    if (genresRow.length === 0) {
      return res.status(404).render("errors/404.ejs", {
        title: "404 | Page Not Found",
        description: "Oops! Genre not found!",
      });
    }

    const [books] = await poolit.query(
      "SELECT * FROM books WHERE genre_id = ? ORDER BY title ASC",
      [id],
    );

    return res.status(200).render("genres/show.ejs", {
      title: `${genresRow[0].name} | Genres`,
      genre: genresRow[0],
      books,
    });
  } catch (error) {
    console.log("Error fetching genre:", error);
    return res.status(500).render("errors/error.ejs", {
      title: "Error | Internal Server Error",
      error: "Something went wrong on the server. Please try again later.",
    });
  }
};

exports.newGenres = async (req, res) => {
  return res.render("genres/new.ejs", {
    title: "Create New Genre | Book Store Inventory",
    errors: [],
    oldValue: {},
  });
};

exports.newGenresPost = async (req, res) => {
  const { data, errors } = parseAndValidateGenre(req.body);

  if (errors.length > 0) {
    return res.status(400).render("genres/new.ejs", {
      errors,
      oldValue: req.body,
      title: "Create New Genre | Book Store Inventory",
    });
  }

  try {
    await poolit.query(
      "INSERT INTO genres (name, description) VALUES (?, ?)",
      [data.name, data.description],
    );
    return res.redirect("/genres");
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).render("genres/new.ejs", {
        errors: ["A genre with that name already exists."],
        oldValue: req.body,
        title: "Create New Genre | Book Store Inventory",
      });
    }

    console.log("Error creating genre:", error);
    return res.status(500).render("errors/error.ejs", {
      title: "Error | Internal Server Error",
      error: "Failed to create genre",
    });
  }
};

exports.editGenreGet = async (req, res) => {
  const id = req.params.id;
  try {
    const [rows] = await poolit.query("SELECT * FROM genres WHERE id = ?", [
      id,
    ]);
    if (rows.length === 0) {
      return res.status(404).render("errors/404.ejs", {
        title: "404 | Page Not Found",
        description: "Oops! Genre not found!",
      });
    }

    return res.status(200).render("genres/edit.ejs", {
      title: `Edit ${rows[0].name} | Genres`,
      genre: rows[0],
      oldValue: rows[0],
      errors: [],
    });
  } catch (error) {
    console.log("Error loading edit genre form:", error);
    return res.status(500).render("errors/error.ejs", {
      title: "Error | Internal Server Error",
      error: "Failed to load edit genre form",
    });
  }
};

exports.editGenrePost = async (req, res) => {
  const id = req.params.id;
  const { data, errors } = parseAndValidateGenre(req.body);

  if (!isValidAdminPassword(req.body.adminPassword)) {
    errors.unshift("Incorrect admin password.");
  }

  try {
    const [existingRows] = await poolit.query(
      "SELECT * FROM genres WHERE id = ?",
      [id],
    );
    if (existingRows.length === 0) {
      return res.status(404).render("errors/404.ejs", {
        title: "404 | Page Not Found",
        description: "Oops! Genre not found!",
      });
    }

    if (errors.length > 0) {
      const status = isValidAdminPassword(req.body.adminPassword) ? 400 : 403;
      return res.status(status).render("genres/edit.ejs", {
        title: `Edit ${existingRows[0].name} | Genres`,
        genre: existingRows[0],
        oldValue: req.body,
        errors,
      });
    }

    await poolit.query(
      "UPDATE genres SET name = ?, description = ? WHERE id = ?",
      [data.name, data.description, id],
    );
    return res.redirect(`/genres/${id}`);
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).render("genres/edit.ejs", {
        title: "Edit Genre | Genres",
        genre: { id, ...req.body },
        oldValue: req.body,
        errors: ["Another genre with that name already exists."],
      });
    }

    console.log("Error updating genre:", error);
    return res.status(500).render("errors/error.ejs", {
      title: "Error | Internal Server Error",
      error: "Failed to update genre",
    });
  }
};

exports.deleteGenreGet = async (req, res) => {
  const id = req.params.id;
  try {
    const [rows] = await poolit.query(
      `SELECT genres.*, COUNT(books.id) AS book_count
       FROM genres
       LEFT JOIN books ON genres.id = books.genre_id
       WHERE genres.id = ?
       GROUP BY genres.id`,
      [id],
    );
    if (rows.length === 0) {
      return res.status(404).render("errors/404.ejs", {
        title: "404 | Page Not Found",
        description: "Oops! Genre not found!",
      });
    }

    return res.status(200).render("genres/delete.ejs", {
      title: `Delete ${rows[0].name} | Genres`,
      genre: rows[0],
      errors: [],
    });
  } catch (error) {
    console.log("Error loading delete genre confirmation:", error);
    return res.status(500).render("errors/error.ejs", {
      title: "Error | Internal Server Error",
      error: "Failed to load delete confirmation",
    });
  }
};

exports.deleteGenrePost = async (req, res) => {
  const id = req.params.id;
  try {
    const [rows] = await poolit.query(
      `SELECT genres.*, COUNT(books.id) AS book_count
       FROM genres
       LEFT JOIN books ON genres.id = books.genre_id
       WHERE genres.id = ?
       GROUP BY genres.id`,
      [id],
    );
    if (rows.length === 0) {
      return res.status(404).render("errors/404.ejs", {
        title: "404 | Page Not Found",
        description: "Oops! Genre not found!",
      });
    }

    if (!isValidAdminPassword(req.body.adminPassword)) {
      return res.status(403).render("genres/delete.ejs", {
        title: `Delete ${rows[0].name} | Genres`,
        genre: rows[0],
        errors: ["Incorrect admin password."],
      });
    }

    // ON DELETE SET NULL automatically keeps existing books as uncategorized (genre_id = NULL)
    await poolit.query("DELETE FROM genres WHERE id = ?", [id]);
    return res.redirect("/genres");
  } catch (error) {
    console.log("Error deleting genre:", error);
    return res.status(500).render("errors/error.ejs", {
      title: "Error | Internal Server Error",
      error: "Failed to delete genre",
    });
  }
};
