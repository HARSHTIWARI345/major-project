const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const Review = require('./review.js');

const listingSchema = new Schema({
    title: {
        type: String,
        required: true
    },
    description: String,
    image: {
       url: String,
       filename: String
    },
    price: {
    type: Number,
    required: true, // Guarantees a price is always present
    min: 0          // Ensures the price is not negative
  },
    location: String,
    country: String,
    reviews: [{
        type: Schema.Types.ObjectId,
        ref: 'Review'
    }],
    owner: {
        type: Schema.Types.ObjectId,
        ref: 'User',
    },
});

listingSchema.post('findOneAndDelete', async(listing) => {
   if(listing){
    await Review.deleteMany({
        _id: {
            $in: listing.reviews
        }
    });
   }
});

const Listing = mongoose.model('Listing', listingSchema);
module.exports = Listing;
