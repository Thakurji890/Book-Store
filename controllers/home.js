const poolit = require("../db/db");

exports.homepage = async (req, res) => {
  try {
    const [[bookStats], [genreStats], [recentBooks]] = await Promise.all([
      poolit.query(
        `SELECT
           COUNT(*) AS total_books,
           COALESCE(SUM(stock), 0) AS total_stock,
           SUM(CASE WHEN stock <= 3 THEN 1 ELSE 0 END) AS low_stock_count
         FROM books`,
      ),
      poolit.query(`SELECT COUNT(*) AS total_genres FROM genres`),
      poolit.query(
        `SELECT books.id, books.title, books.author, books.price, books.stock, genres.name AS genre_name
         FROM books
         LEFT JOIN genres ON books.genre_id = genres.id
         ORDER BY books.created_at DESC
         LIMIT 5`,
      ),
    ]);

    return res.status(200).render("index.ejs", {
      title: "Home | Book Store Inventory",
      booksCount: bookStats[0].total_books,
      totalStock: bookStats[0].total_stock,
      lowStockCount: bookStats[0].low_stock_count || 0,
      genresCount: genreStats[0].total_genres,
      recentBooks,
    });
  } catch (error) {
    console.log("Error loading homepage:", error);

    return res.status(500).render("errors/error.ejs", {
      title: "Error | Internal Server Error",
      error: "Something went wrong on the server. Please try again later.",
    });
  }
};
