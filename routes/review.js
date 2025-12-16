const express = require("express");
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync");
const { isLoggedIn, validateReview, isreviewAuthor } = require("../middleware");

const reviewsController = require("../controllers/reviews");

// CREATE REVIEW
router.post(
  "/:id/reviews",
  isLoggedIn,
  validateReview,
  wrapAsync(reviewsController.createReview)
);

// DELETE REVIEW
router.delete(
  "/:listingId/reviews/:reviewId",
  isLoggedIn,
  isreviewAuthor,
  wrapAsync(reviewsController.deleteReview)
);

module.exports = router;
