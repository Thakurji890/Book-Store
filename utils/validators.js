const crypto = require("node:crypto");

/**
 * Verifies the submitted admin password against ADMIN_PASSWORD in .env.
 * @param {string | undefined} submitted
 * @returns {boolean}
 */
function isValidAdminPassword(submitted) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || typeof submitted !== "string") {
    return false;
  }

  const submittedBuf = Buffer.from(submitted, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  if (submittedBuf.length !== expectedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(submittedBuf, expectedBuf);
}

/**
 * Parses and validates genre form input.
 * @param {Record<string, any>} body
 */
function parseAndValidateGenre(body) {
  const name = (body.name || "").trim();
  const description = (body.description || "").trim() || null;

  const errors = [];
  if (!name) {
    errors.push("Genre name is required.");
  } else if (name.length > 100) {
    errors.push("Genre name must be 100 characters or less.");
  }

  return {
    data: { name, description },
    errors,
  };
}

/**
 * Parses and validates book form input.
 * Converts blank optional values to null so UNIQUE/FK constraints behave properly.
 * @param {Record<string, any>} body
 */
function parseAndValidateBook(body) {
  const title = (body.title || "").trim();
  const author = (body.author || "").trim();
  const isbn = (body.isbn || "").trim() || null;
  const publishedYearRaw = (body.published_year || "").trim();
  const published_year = publishedYearRaw ? Number(publishedYearRaw) : null;
  const priceRaw = (body.price ?? "").toString().trim();
  const price = Number(priceRaw);
  const stockRaw = (body.stock ?? "").toString().trim();
  const stock = Number(stockRaw);
  const genre_id = body.genre_id ? Number(body.genre_id) : null;
  const description = (body.description || "").trim() || null;

  const errors = [];
  if (!title) errors.push("Title is required.");
  if (!author) errors.push("Author is required.");
  if (priceRaw === "" || Number.isNaN(price) || price < 0) {
    errors.push("Price must be 0 or greater.");
  }
  if (stockRaw === "" || !Number.isInteger(stock) || stock < 0) {
    errors.push("Stock must be a whole number (0 or greater).");
  }
  if (published_year !== null && !Number.isInteger(published_year)) {
    errors.push("Published year must be a valid whole year.");
  }
  if (genre_id !== null && (!Number.isInteger(genre_id) || genre_id <= 0)) {
    errors.push("Selected genre is invalid.");
  }

  return {
    data: {
      title,
      author,
      isbn,
      published_year,
      price,
      stock,
      genre_id,
      description,
    },
    errors,
  };
}

module.exports = {
  isValidAdminPassword,
  parseAndValidateGenre,
  parseAndValidateBook,
};
