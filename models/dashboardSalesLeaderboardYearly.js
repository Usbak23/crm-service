const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");

const dashboardSalesLeaderboardYearlySchema = new Schema(
  {
    organization: Schema.Types.ObjectId,
    year: { type: Number },
    owner: {
      _id: { type: Schema.Types.ObjectId },
      name: { type: String },
    },
    totalOpportunityWon: { type: Number, default: 0 },
    totalRevenueWon: { type: Number, default: 0 },
    opportunityTypes: [
      {
        _id: { type: Schema.Types.ObjectId },
        name: { type: String },
        totalOpportunityWon: { type: Number, default: 0 },
        totalRevenueWon: { type: Number, default: 0 },
      },
    ],
  },
  {
    collection: "dashboard_sales_leaderboard_yearly",
  }
);

dashboardSalesLeaderboardYearlySchema.plugin(idValidator);
dashboardSalesLeaderboardYearlySchema.plugin(aggregatePaginate);
dashboardSalesLeaderboardYearlySchema.plugin(mongoosePaginate);

mongoose.model(
  "DashboardSalesLeaderboardYearly",
  dashboardSalesLeaderboardYearlySchema
);

const DashboardSalesLeaderboardYearly = mongoose.model(
  "DashboardSalesLeaderboardYearly"
);

const DashboardSalesLeaderboardYearlyQuery = {
  findAll: async (query = {}) => {
    return await DashboardSalesLeaderboardYearly.find(query)
      .select("-__v -organization -year")
      .lean()
      .limit(10);
  },
  create: async (params = {}) => {
    return await DashboardSalesLeaderboardYearly.create(params);
  },
  deleteMany: async (params = {}) => {
    return await DashboardSalesLeaderboardYearly.deleteMany(params);
  },
};

module.exports = DashboardSalesLeaderboardYearlyQuery;
