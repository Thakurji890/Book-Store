const { Router } = require("express");
const Route = Router();

const {
  getAllGenres,
  getGenreById,
  newGenres,
  newGenresPost,
  editGenreGet,
  editGenrePost,
  deleteGenreGet,
  deleteGenrePost,
} = require("../controllers/genreController.js");

Route.get("/", getAllGenres);
Route.get("/new", newGenres);
Route.post("/new", newGenresPost);
Route.get("/:id/edit", editGenreGet);
Route.post("/:id/edit", editGenrePost);
Route.get("/:id/delete", deleteGenreGet);
Route.post("/:id/delete", deleteGenrePost);
Route.get("/:id", getGenreById);

module.exports = Route;
