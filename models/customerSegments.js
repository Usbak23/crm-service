const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const customerSegmentsSchema = new Schema(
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
  { collection: "customer_segments" }
);

customerSegmentsSchema.plugin(idValidator);

mongoose.model("CustomerSegments", customerSegmentsSchema);

const CustomerSegments = mongoose.model("CustomerSegments");

const CustomerSegmentsQuery = {
  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false,
    };
    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }

    return await CustomerSegments.find(query).select("-__v -isDeleted").lean();
  },
};

module.exports = CustomerSegmentsQuery;
