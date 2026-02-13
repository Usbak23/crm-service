const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const opportunityRevenueSchema = new Schema(
  {
    totalRevenueClosed: {
      type: Number,
      required: true,
      default: 0,
    },
    year: {
      type: Number,
      required: true
    },
    quarter: {
      type: String,
      enum: ["first", "second", "third", "fourth"],
      required: true,
    },
    totalRevenueWon: {
      type: Number,
      required: true,
      default: 0,
    },
    persentageRevenueWon:{
      type: Number,
      required: true,
      default: 0,
    },
    updatedDate: Date,
  },
  { collection: "opportunity_revenue" }
);

opportunityRevenueSchema.plugin(idValidator);

mongoose.model("OpportunityRevenue", opportunityRevenueSchema);

const OpportunityRevenue = mongoose.model("OpportunityRevenue");

const OpportunityRevenueQuery = {
  findAll: async (opts = {}) => {
    let query = {};

    return await OpportunityRevenue.find(query).lean();
  },
};

module.exports = OpportunityRevenueQuery;
