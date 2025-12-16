const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const reviewSchema = new Schema({
    // Change 'string' to 'String' (capital 'S')
    comment: String, 

    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    createdAt: {
        type: Date,
        default: Date.now()
    },
    author : {
        type: Schema.Types.ObjectId,
        ref: 'User'
    }
},{ timestamps: true });

module.exports = mongoose.model('Review', reviewSchema);