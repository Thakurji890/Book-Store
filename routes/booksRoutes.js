const { Router } = require("express");
const Route = Router();
const {
  getAllBooks,
  getBookById,
  createBook,
  createBookPost,
  editBookGet,
  editBookPost,
  deleteBookGet,
  deleteBookPost,
} = require("../controllers/bookController.js");

Route.get("/", getAllBooks);
Route.get("/new", createBook);
Route.post("/new", createBookPost);
Route.get("/:id/edit", editBookGet);
Route.post("/:id/edit", editBookPost);
Route.get("/:id/delete", deleteBookGet);
Route.post("/:id/delete", deleteBookPost);
Route.get("/:id", getBookById);

module.exports = Route;
