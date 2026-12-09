require("dotenv").config();
const express = require("express");
const path = require("node:path");
const indexRoutes = require("./routes/indexRoutes.js");
const genresRoutes = require("./routes/genresRoutes.js");
const booksRoutes = require("./routes/booksRoutes.js");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || process.env.SERVER_PORT || 3300;

app.use("/", indexRoutes);
app.use("/genres", genresRoutes);
app.use("/books", booksRoutes);
app.use((req, res) => {
  res.status(404).render("errors/404.ejs", {
    title: "404 | Page Not Found",
    description: "Oops ! Page Not Found!",
  });
});

app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).render("errors/error.ejs", {
    title: "Error | Internal Server Error",
    error: "Something went wrong on the server. Please try again later.",
  });
});

app.listen(PORT, (error) => {
  if (error) {
    console.log(error);
    return;
  }
  console.log(`server is running on PORT ${PORT}`);
});
