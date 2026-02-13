const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");

const dashboardSalesLeaderboardQuarterlySchema = new Schema(
  {
    organization: Schema.Types.ObjectId,
    year: { type: Number },
    quarter: { type: String, enum: ["first", "second", "third", "fourth"] },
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
    collection: "dashboard_sales_leaderboard_quarterly",
  }
);

dashboardSalesLeaderboardQuarterlySchema.plugin(idValidator);
dashboardSalesLeaderboardQuarterlySchema.plugin(aggregatePaginate);
dashboardSalesLeaderboardQuarterlySchema.plugin(mongoosePaginate);

mongoose.model(
  "DashboardSalesLeaderboardQuarterly",
  dashboardSalesLeaderboardQuarterlySchema
);

const DashboardSalesLeaderboardQuarterly = mongoose.model(
  "DashboardSalesLeaderboardQuarterly"
);

const DashboardSalesLeaderboardQuarterlyQuery = {
  findAll: async (query = {}) => {
    return await DashboardSalesLeaderboardQuarterly.find(query)
      .select("-__v -organization -year")
      .lean()
      .limit(10);
  },
  create: async (params = {}) => {
    return await DashboardSalesLeaderboardQuarterly.create(params);
  },
  deleteMany: async (params = {}) => {
    return await DashboardSalesLeaderboardQuarterly.deleteMany(params);
  },
};

module.exports = DashboardSalesLeaderboardQuarterlyQuery;
