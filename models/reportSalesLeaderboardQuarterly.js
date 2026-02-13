const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");

const reportSalesLeaderboardQuarterlySchema = new Schema(
  {
    organization: Schema.Types.ObjectId,
    owner: {
      _id: { type: Schema.Types.ObjectId },
      name: { type: String },
    },
    year: { type: Number },
    quarter: { type: String, enum: ["first", "second", "third", "fourth"] },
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
    collection: "report_sales_leaderboard_quarterly",
  }
);

reportSalesLeaderboardQuarterlySchema.plugin(idValidator);
reportSalesLeaderboardQuarterlySchema.plugin(aggregatePaginate);
reportSalesLeaderboardQuarterlySchema.plugin(mongoosePaginate);

mongoose.model(
  "ReportSalesLeaderboardQuarterly",
  reportSalesLeaderboardQuarterlySchema
);

const ReportSalesLeaderboardQuarterly = mongoose.model(
  "ReportSalesLeaderboardQuarterly"
);

const ReportSalesLeaderboardQuarterlyQuery = {
  search: async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";
    search = new RegExp(search, "i");

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
      sort: opts.sortBy || "-totalRevenue",
      select: "-organization -year -quarter -__v -id -_id",
      lean: true,
    };

    let query = {
      organization: new mongoose.Types.ObjectId(opts.organization),
    };

    if (opts.year) {
      query.year = parseInt(opts.year);
    }

    if (opts.quarter) {
      query.quarter = opts.quarter;
    }

    const aggregate = ReportSalesLeaderboardQuarterly.aggregate([
      {
        $unwind: {
          path: "$types",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $unwind: {
          path: "$types.opportunities",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $match: {
          $and: [
            query,
            {
              $or: [
                { "owner.name": search },
                { "types.opportunities.name": search },
                { "types.opportunities.account.name": search },
              ],
            },
          ],
        },
      },
      {
        $group: {
          _id: {
            _id: "$_id",
            type_id: "$types._id",
            totalOpportunity: "$types.totalOpportunity",
            totalRevenue: "$types.totalRevenue",
            name: "$types.name",
          },
          types: { $push: "$types.opportunities" },
          totalRevenue: { $first: "$totalRevenue" },
          totalOpportunity: { $first: "$totalOpportunity" },
          owner: { $first: "$owner" },
          organization: { $first: "$organization" },
          year: { $first: "$year" },
          quarter: { $first: "$quarter" },
          types: { $push: "$types.opportunities" },
        },
      },
      {
        $group: {
          _id: "$_id._id",
          types: {
            $push: {
              _id: "$_id.type_id",
              totalOpportunity: "$_id.totalOpportunity",
              totalRevenue: "$_id.totalRevenue",
              name: "$_id.name",
              opportunities: "$types",
            },
          },
          totalRevenue: { $first: "$totalRevenue" },
          totalOpportunity: { $first: "$totalOpportunity" },
          owner: { $first: "$owner" },
          organization: { $first: "$organization" },
          year: { $first: "$year" },
          quarter: { $first: "$quarter" },
        },
      },
    ]);

    const reports = await ReportSalesLeaderboardQuarterly.aggregatePaginate(
      aggregate,
      paginateOptions
    );

    return reports;
  },
  create: async (params = {}) => {
    return await ReportSalesLeaderboardQuarterly.create(params);
  },
  deleteMany: async (params = {}) => {
    return await ReportSalesLeaderboardQuarterly.deleteMany(params);
  },
  export: async (opts = {}) => {
    let query = {
      organization: new mongoose.Types.ObjectId(opts.organization),
    };

    if (opts.year) {
      query.year = parseInt(opts.year);
    }

    if (opts.quarter) {
      query.quarter = opts.quarter;
    }

    return await ReportSalesLeaderboardQuarterly.aggregate([
      [
        {
          $match: query,
        },
        {
          $unwind: {
            path: "$types",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $unwind: {
            path: "$types.opportunities",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $project: {
            _id: 0,
            Owner: "$owner.name",
            TotalRevenue: "$totalRevenue",
            Type: "$types.name",
            OpportunityName: "$types.opportunities.name",
            AccountName: "$types.opportunities.account.name",
            ClosedDate: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$types.opportunities.closingDate",
              },
            },
            Revenue: "$types.opportunities.actualRevenue",
          },
        },
        {
          $sort: {
            Revenue: 1,
          },
        },
      ],
    ]);
  },
};

module.exports = ReportSalesLeaderboardQuarterlyQuery;
