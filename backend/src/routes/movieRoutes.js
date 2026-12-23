const express = require("express");
const router = express.Router();
const {
  getPopular,
  search,
  getGenres,
  discover,
  getMovieById,
  getFreeMovies,
  getFreeMovieById,
} = require("../controllers/movieController");

router.get("/popular", getPopular);
router.get("/search", search);
router.get("/genres", getGenres);
router.get("/discover", discover);
router.get("/free", getFreeMovies);
router.get("/free/:identifier", getFreeMovieById);
router.get("/:id", getMovieById);

module.exports = router;
