const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");

const dashboardClosedWonYearlySchema = new Schema(
  {
    organization: Schema.Types.ObjectId,
    year: { type: Number },
    totalOpportunityWon: { type: Number, default: 0 },
    totalOpportunityClosed: { type: Number, default: 0 },
    totalRevenueWon: { type: Number, default: 0 },
    totalRevenueClosed: { type: Number, default: 0 },
    percentageRevenueWon: { type: Number, default: 0 }
  },
  {
    collection: "dashboard_closed_won_yearly",
  }
);

dashboardClosedWonYearlySchema.plugin(idValidator);
dashboardClosedWonYearlySchema.plugin(aggregatePaginate);
dashboardClosedWonYearlySchema.plugin(mongoosePaginate);

mongoose.model(
  "DashboardClosedWonYearly",
  dashboardClosedWonYearlySchema
);

const DashboardClosedWonYearly = mongoose.model(
  "DashboardClosedWonYearly"
);

const DashboardClosedWonYearlyQuery = {
  findAll: async (query = {}) => {
    return await DashboardClosedWonYearly.find(query)
      .select("-__v -organization -year")
      .lean()
      .limit(10);
  },
  create: async (params = {}) => {
    return await DashboardClosedWonYearly.create(params);
  },
  deleteMany: async (params = {}) => {
    return await DashboardClosedWonYearly.deleteMany(params);
  },
};

module.exports = DashboardClosedWonYearlyQuery;
