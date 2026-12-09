require("dotenv").config();
const poolit = require("./db.js");

const SAMPLE_GENRES = [
  {
    name: "Science Fiction",
    description:
      "Speculative worlds, space exploration, futuristic technology, and big ideas.",
  },
  {
    name: "Fantasy",
    description:
      "Epic quests, magic systems, mythic realms, and unforgettable heroes.",
  },
  {
    name: "Mystery & Thriller",
    description:
      "Suspenseful whodunits, detective investigations, and page-turning twists.",
  },
  {
    name: "History",
    description:
      "Non-fiction deep dives into civilizations, pivotal events, and biographies.",
  },
  {
    name: "Technology & Programming",
    description:
      "Software craftsmanship, computer science, databases, and engineering.",
  },
  {
    name: "Classic Literature",
    description:
      "Timeless novels that shaped world literature across generations.",
  },
];

const SAMPLE_BOOKS = [
  {
    title: "Dune",
    author: "Frank Herbert",
    isbn: "9780441172719",
    published_year: 1965,
    price: 18.99,
    stock: 14,
    genreName: "Science Fiction",
    description:
      "Set on the desert planet Arrakis, Paul Atreides navigates politics, prophecy, and survival.",
  },
  {
    title: "Project Hail Mary",
    author: "Andy Weir",
    isbn: "9780593135204",
    published_year: 2021,
    price: 19.5,
    stock: 9,
    genreName: "Science Fiction",
    description:
      "A lone astronaut wakes up light-years from home with a mission to save Earth.",
  },
  {
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    isbn: "9780547928227",
    published_year: 1937,
    price: 14.99,
    stock: 18,
    genreName: "Fantasy",
    description:
      "Bilbo Baggins is swept into an unexpected quest to reclaim the Lonely Mountain.",
  },
  {
    title: "The Name of the Wind",
    author: "Patrick Rothfuss",
    isbn: "9780756404741",
    published_year: 2007,
    price: 16.99,
    stock: 3,
    genreName: "Fantasy",
    description:
      "The tale of Kvothe, a gifted young musician and arcanist who becomes a legend.",
  },
  {
    title: "The Girl with the Dragon Tattoo",
    author: "Stieg Larsson",
    isbn: "9780307949486",
    published_year: 2005,
    price: 15.99,
    stock: 7,
    genreName: "Mystery & Thriller",
    description:
      "An investigative journalist and a brilliant hacker uncover a decades-old disappearance.",
  },
  {
    title: "And Then There Were None",
    author: "Agatha Christie",
    isbn: "9780062073488",
    published_year: 1939,
    price: 11.99,
    stock: 11,
    genreName: "Mystery & Thriller",
    description:
      "Ten strangers invited to an isolated island begin disappearing one by one.",
  },
  {
    title: "Sapiens: A Brief History of Humankind",
    author: "Yuval Noah Harari",
    isbn: "9780062316097",
    published_year: 2011,
    price: 22.0,
    stock: 12,
    genreName: "History",
    description:
      "A sweeping exploration of how Homo sapiens shaped societies, empires, and science.",
  },
  {
    title: "The Silk Roads",
    author: "Peter Frankopan",
    isbn: "9781101912379",
    published_year: 2015,
    price: 20.0,
    stock: 2,
    genreName: "History",
    description:
      "A global history centered on the trade networks connecting East and West.",
  },
  {
    title: "Designing Data-Intensive Applications",
    author: "Martin Kleppmann",
    isbn: "9781449373320",
    published_year: 2017,
    price: 44.99,
    stock: 6,
    genreName: "Technology & Programming",
    description:
      "The big ideas behind reliable, scalable, and maintainable distributed systems.",
  },
  {
    title: "The Pragmatic Programmer",
    author: "David Thomas & Andrew Hunt",
    isbn: "9780135957059",
    published_year: 2019,
    price: 42.5,
    stock: 8,
    genreName: "Technology & Programming",
    description:
      "Timeless software engineering practices for modern developers.",
  },
  {
    title: "1984",
    author: "George Orwell",
    isbn: "9780451524935",
    published_year: 1949,
    price: 9.99,
    stock: 20,
    genreName: "Classic Literature",
    description:
      "Winston Smith struggles for truth and freedom inside a surveillance state.",
  },
  {
    title: "Pride and Prejudice",
    author: "Jane Austen",
    isbn: "9780141439518",
    published_year: 1813,
    price: 10.5,
    stock: 1,
    genreName: "Classic Literature",
    description:
      "Elizabeth Bennet and Mr. Darcy navigate manners, family, and misunderstanding.",
  },
];

async function seed() {
  console.log("Ensuring tables exist...");
  await poolit.query(`
    CREATE TABLE IF NOT EXISTS genres (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL UNIQUE,
      description TEXT
    )
  `);

  await poolit.query(`
    CREATE TABLE IF NOT EXISTS books (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(200) NOT NULL,
      author VARCHAR(150) NOT NULL,
      isbn VARCHAR(20) UNIQUE,
      description TEXT,
      price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
      stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
      published_year INT,
      genre_id INT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (genre_id) REFERENCES genres(id) ON DELETE SET NULL
    )
  `);

  console.log("Seeding genres...");
  for (const genre of SAMPLE_GENRES) {
    await poolit.query(
      `INSERT INTO genres (name, description)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE description = COALESCE(description, VALUES(description))`,
      [genre.name, genre.description],
    );
  }

  const [genreRows] = await poolit.query("SELECT id, name FROM genres");
  const genreMap = new Map(genreRows.map((row) => [row.name, row.id]));

  console.log("Seeding books...");
  let insertedCount = 0;
  for (const book of SAMPLE_BOOKS) {
    const genreId = genreMap.get(book.genreName) ?? null;
    const [result] = await poolit.query(
      `INSERT IGNORE INTO books
         (title, author, isbn, published_year, price, stock, genre_id, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        book.title,
        book.author,
        book.isbn,
        book.published_year,
        book.price,
        book.stock,
        genreId,
        book.description,
      ],
    );
    if (result.affectedRows > 0) {
      insertedCount += 1;
    }
  }

  console.log(
    `Seed complete: ${SAMPLE_GENRES.length} genres ready, ${insertedCount} new books inserted.`,
  );
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await poolit.end();
  });
