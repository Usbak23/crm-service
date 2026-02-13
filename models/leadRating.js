const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const leadRatingSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    isDeleted: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  { collection: "lead_ratings" }
);

leadRatingSchema.plugin(idValidator);

mongoose.model("LeadRating", leadRatingSchema);

const LeadRating = mongoose.model("LeadRating");

const LeadRatingQuery = {
  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false
    };
    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }
    return await LeadRating.find(query).select("-__v -isDeleted").lean();
  },
};

module.exports = LeadRatingQuery;
