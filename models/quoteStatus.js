const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const quoteStatusSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    orderTo: {
      type: Number,
      required: true,
      default: 0
    },
    isDeleted: {
      type: Boolean,
      required: true,
      default: false,
    },
    isVisible: {
      type: Boolean,
      required: true,
      default: true,
    },
  },
  { collection: "quote_statuses" }
);

quoteStatusSchema.plugin(idValidator);

mongoose.model("QuoteStatus", quoteStatusSchema);

const QuoteStatus = mongoose.model("QuoteStatus");

const QuoteStatusQuery = {
  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false,
      isVisible: true,
    };
    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }

    return await QuoteStatus.find(query).sort({ orderTo : 1 }).select("-orderTo -__v -isDeleted").lean();
  },
};

module.exports = QuoteStatusQuery;