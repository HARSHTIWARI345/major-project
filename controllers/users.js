const User = require("../models/user");

// ======================
// RENDER SIGNUP FORM
// ======================
module.exports.renderSignupForm = (req, res) => {
  return res.render("users/signup.ejs");
};

// ======================
// SIGNUP
// ======================
module.exports.signup = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    const newUser = new User({ username, email });
    const registeredUser = await User.register(newUser, password);

    req.login(registeredUser, (err) => {
      if (err) return next(err);

      req.flash("success", "Welcome to Wanderlust!");
      return res.redirect("/listings"); // ✅ RETURN
    });
  } catch (e) {
    req.flash("error", e.message);
    return res.redirect("/signup"); // ✅ RETURN
  }
};

// ======================
// RENDER LOGIN FORM
// ======================
module.exports.renderLoginForm = (req, res) => {
  return res.render("users/login.ejs");
};

// ======================
// LOGIN
// ======================
module.exports.login = (req, res) => {
  req.flash("success", "Welcome back to Wanderlust!");
  const redirectUrl = res.locals.redirectUrl || "/listings";
  return res.redirect(redirectUrl); // ✅ RETURN
};

// ======================
// LOGOUT
// ======================
module.exports.logout = (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);

    req.flash("success", "You are logged out now!");
    return res.redirect("/listings"); // ✅ RETURN
  });
};
