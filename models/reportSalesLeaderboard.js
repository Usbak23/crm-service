const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");

const reportSalesLeaderboardSchema = new Schema(
  {
    organization: Schema.Types.ObjectId,
    owner: {
      _id: { type: Schema.Types.ObjectId },
      name: { type: String },
    },
    totalOpportunity: { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 },
    types: [
      {
        _id: { type: Schema.Types.ObjectId },
        name: { type: String },
        totalOpportunity: { type: Number, default: 0 },
        totalRevenue: { type: Number, default: 0 },
        opportunities: [
          {
            _id: { type: Schema.Types.ObjectId },
            name: { type: String },
            account: {
              _id: { type: Schema.Types.ObjectId },
              name: { type: String },
            },
            closingDate: { type: Date },
            actualRevenue: { type: Number, default: 0 },
          },
        ],
      },
    ],
  },
  {
    collection: "report_sales_leaderboard",
  }
);

reportSalesLeaderboardSchema.plugin(idValidator);
reportSalesLeaderboardSchema.plugin(aggregatePaginate);
reportSalesLeaderboardSchema.plugin(mongoosePaginate);

mongoose.model("ReportSalesLeaderboard", reportSalesLeaderboardSchema);

const ReportSalesLeaderboard = mongoose.model("ReportSalesLeaderboard");

const ReportSalesLeaderboardQuery = {
  search: async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
      sort: opts.sortBy || "-owner",
      lean: true,
    };

    let query = {};

    if (opts.year) {
      query.year = opts.year;
    }

    const reports = await ReportSalesLeaderboard.paginate(
      {
        $and: [
          query,
        ],
      },
      paginateOptions
    );
    return reports;
  },
  create: async (params = {}) => {
    return await ReportSalesLeaderboard.create(params);
  },
  deleteMany: async (params = {}) => {
    return await ReportSalesLeaderboard.deleteMany(params);
  },
};

module.exports = ReportSalesLeaderboardQuery;
