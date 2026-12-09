const { Router } = require("express");
const Route = Router();

const { homepage } = require("../controllers/home.js");
Route.get("/", homepage);

module.exports = Route;
