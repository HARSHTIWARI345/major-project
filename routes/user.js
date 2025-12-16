const express = require("express");
const router = express.Router();
const passport = require("passport");

const usersController = require("../controllers/users");
const { saveRedirectTo } = require("../middleware");

// ======================
// SIGNUP
// ======================
router
  .route("/signup")
  .get(usersController.renderSignupForm)
  .post(usersController.signup);

// ======================
// LOGIN
// ======================
router
  .route("/login")
  .get(usersController.renderLoginForm)
  .post(
    saveRedirectTo,
    passport.authenticate("local", {
      failureRedirect: "/login",
      failureFlash: true,
    }),
    usersController.login
  );

// ======================
// LOGOUT
// ======================
router.get("/logout", usersController.logout);

module.exports = router;
