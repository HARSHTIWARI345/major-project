const Listing = require("../models/listing");

// ======================
// INDEX
// ======================
module.exports.index = async (req, res) => {
  const allListings = await Listing.find({});
  return res.render("listings/index.ejs", { allListings });
};

// ======================
// NEW FORM
// ======================
module.exports.renderNewForm = (req, res) => {
  return res.render("listings/new.ejs");
};

// ======================
// SHOW
// ======================
module.exports.showListing = async (req, res) => {
  const { id } = req.params;

  const listing = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: { path: "author" },
    })
    .populate("owner");

  if (!listing) {
    req.flash("error", "Listing not found!");
    return res.redirect("/listings"); // ✅ return
  }

  return res.render("listings/show.ejs", { listing });
};

// ======================
// CREATE
// ======================
module.exports.createListing = async (req, res) => {
  const listing = new Listing(req.body.listing);
  listing.owner = req.user._id;

  // ✅ SAFE IMAGE HANDLING
  if (req.file) {
    listing.image = {
      url: req.file.path,
      filename: req.file.filename,
    };
  }

  await listing.save();

  req.flash("success", "Successfully created a new listing!");
  return res.redirect("/listings"); // ✅ return
};

// ======================
// EDIT FORM
// ======================
module.exports.renderEditForm = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);

  if (!listing) {
    req.flash("error", "Listing not found!");
    return res.redirect("/listings");
  }

  let originalImage = listing.image?.url;
  if (originalImage) {
    originalImage = originalImage.replace("/upload", "/upload/w_300");
  }

  return res.render("listings/edit.ejs", { listing, originalImage });
};

// ======================
// UPDATE
// ======================
module.exports.updateListing = async (req, res) => {
  const { id } = req.params;

  const listing = await Listing.findByIdAndUpdate(id, req.body.listing, {
    new: true,
  });

  // ✅ update image only if new file uploaded
  if (req.file) {
    listing.image = {
      url: req.file.path,
      filename: req.file.filename,
    };
    await listing.save();
  }

  req.flash("success", "Listing updated!");
  return res.redirect(`/listings/${id}`);
};

// ======================
// DELETE
// ======================
module.exports.deleteListing = async (req, res) => {
  const { id } = req.params;

  await Listing.findByIdAndDelete(id);

  req.flash("success", "Listing deleted!");
  return res.redirect("/listings");
};
