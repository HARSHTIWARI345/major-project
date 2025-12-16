/**********************************
 * ENV CONFIG
 **********************************/
if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

// 🔒 HARD FAIL IF ENV IS MISSING
if (!process.env.SESSION_SECRET) {
  throw new Error("❌ SESSION_SECRET is missing in .env");
}
if (!process.env.ATLASDB_URL) {
  throw new Error("❌ ATLASDB_URL is missing in .env");
}

/**********************************
 * IMPORTS
 **********************************/
const express = require("express");
const app = express();

const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");

const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");

const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user");

const ExpressError = require("./utils/ExpressError");

/**********************************
 * ROUTES
 **********************************/
const listingRouter = require("./routes/listing");
const reviewRouter = require("./routes/review");
const userRouter = require("./routes/user");

/**********************************
 * DATABASE
 **********************************/
mongoose
  .connect(process.env.ATLASDB_URL)
  .then(() => console.log("connected to DB"))
  .catch(err => console.log(err));

/**********************************
 * VIEW ENGINE
 **********************************/
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

/**********************************
 * MIDDLEWARE
 **********************************/
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

/**********************************
 * SESSION STORE (🔥 FIXED 🔥)
 **********************************/
const store = MongoStore.create({
  mongoUrl: process.env.ATLASDB_URL,
  touchAfter: 24 * 60 * 60, // 1 day
});

store.on("error", (err) => {
  console.log("SESSION STORE ERROR:", err);
});

app.use(
  session({
    store,
    name: "wanderlust.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24 * 7, // 1 week
    },
  })
);

app.use(flash());

/**********************************
 * PASSPORT
 **********************************/
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

/**********************************
 * GLOBAL LOCALS
 **********************************/
app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  next();
});

/**********************************
 * ROUTES
 **********************************/
app.use("/listings", listingRouter);
app.use("/listings", reviewRouter);
app.use("/", userRouter);

app.get("/favicon.ico", (req, res) => res.sendStatus(204));

/**********************************
 * 404 HANDLER (EXPRESS 5 SAFE)
 **********************************/
app.use((req, res, next) => {
  next(new ExpressError(404, "Page Not Found"));
});

/**********************************
 * ERROR HANDLER (🔥 HEADERS SAFE 🔥)
 **********************************/
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }
  const statusCode = err.statusCode || 500;
  const message = err.message || "Something went wrong!";
  res.status(statusCode).render("error.ejs", { message });
});

/**********************************
 * SERVER
 **********************************/
app.listen(8080, () => {
  console.log("Server is listening on port 8080");
});
