const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");

const dashboardClosedWonQuarterlySchema = new Schema(
  {
    organization: Schema.Types.ObjectId,
    year: { type: Number },
    quarter: { type: String, enum: ["first", "second", "third", "fourth"] },
    totalOpportunityWon: { type: Number, default: 0 },
    totalOpportunityClosed: { type: Number, default: 0 },
    totalRevenueWon: { type: Number, default: 0 },
    totalRevenueClosed: { type: Number, default: 0 },
    percentageRevenueWon: { type: Number, default: 0 }
  },
  {
    collection: "dashboard_closed_won_quarterly",
  }
);

dashboardClosedWonQuarterlySchema.plugin(idValidator);
dashboardClosedWonQuarterlySchema.plugin(aggregatePaginate);
dashboardClosedWonQuarterlySchema.plugin(mongoosePaginate);

mongoose.model(
  "DashboardClosedWonQuarterly",
  dashboardClosedWonQuarterlySchema
);

const DashboardClosedWonQuarterly = mongoose.model(
  "DashboardClosedWonQuarterly"
);

const DashboardClosedWonQuarterlyQuery = {
  findAll: async (query = {}) => {
    return await DashboardClosedWonQuarterly.find(query)
      .select("-__v -organization -year")
      .lean()
      .limit(10);
  },
  create: async (params = {}) => {
    return await DashboardClosedWonQuarterly.create(params);
  },
  deleteMany: async (params = {}) => {
    return await DashboardClosedWonQuarterly.deleteMany(params);
  },
};

module.exports = DashboardClosedWonQuarterlyQuery;
