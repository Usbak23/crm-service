const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");

const dashboardSalesPipelineRepSchema = new Schema(
  {
    organization: Schema.Types.ObjectId,
    year: { type: Number },
    semester: { type: String },
    quarter: { type: String },
    month: { type: Number },
    updatedDate: { type: Date },
    owner: {
      _id: { type: Schema.Types.ObjectId },
      name: { type: String },
    },
    totalOpportunity: { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 },
    stages: [
      {
        stage: {
          _id: { type: Schema.Types.ObjectId },
          name: { type: String },
        },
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
            closedDate: { type: Date },
            revenue: { type: Number, default: 0 },
          },
        ],
      },
    ],
  },
  {
    collection: "dashboard_sales_pipeline_rep",
  }
);

dashboardSalesPipelineRepSchema.plugin(idValidator);
dashboardSalesPipelineRepSchema.plugin(aggregatePaginate);
dashboardSalesPipelineRepSchema.plugin(mongoosePaginate);

mongoose.model("DashboardSalesPipelineRep", dashboardSalesPipelineRepSchema);

const DashboardSalesPipelineRep = mongoose.model("DashboardSalesPipelineRep");

const DashboardSalesPipelineRepQuery = {
  findAll: async (opts = {}) => {
    let query = {
      organization: new mongoose.Types.ObjectId(opts.organization),
      year: parseInt(opts.year),
      month: opts.month,
    };

    return await DashboardSalesPipelineRep.aggregate([
      {
        $unwind: {
          path: "$stages",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $match: query,
      },
      {
        $group: {
          _id: {
            stage: "$stages.stage",
            year: "$year",
            owner: "$owner",
          },
          totalRevenue: {
            $first: "$stages.totalRevenue",
          },
          totalOpportunity: {
            $first: "$stages.totalOpportunity",
          },
          organization: {
            $first: "$organization",
          },
          year: {
            $first: "$year",
          },
        },
      },
      {
        $group: {
          _id: "$_id.owner._id",
          stages: {
            $push: {
              stage: "$_id.stage",
              totalOpportunity: "$totalOpportunity",
              totalRevenue: "$totalRevenue",
            },
          },
          totalRevenue: {
            $sum: "$totalRevenue",
          },
          totalOpportunity: {
            $sum: "$totalOpportunity",
          },
          owner: {
            $first: "$_id.owner",
          },          
        },
      },
      {
        $sort: {
          totalRevenue: -1,
        },
      },
      {
        $limit: 10,
      },
    ]);
  },
  create: async (params = {}) => {
    return await DashboardSalesPipelineRep.create(params);
  },
  deleteMany: async (params = {}) => {
    return await DashboardSalesPipelineRep.deleteMany(params);
  },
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
      year: parseInt(opts.year),
      month: opts.month,
    };

    const agg = [
      {
        $unwind: {
          path: "$stages",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $unwind: {
          path: "$stages.opportunities",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $match: {
          $and: [
            query,
            {
              $or: [
                { "stages.stage.name": search },
                { "stages.opportunities.name": search },
                { "stages.opportunities.account.name": search },
              ],
            },
          ],
        },
      },
      {
        $group: {
          _id: {
            stage: "$stages.stage",
            year: "$year",
            owner: "$owner",
          },
          opportunities: {
            $push: "$stages.opportunities",
          },
          totalRevenue: {
            $sum: "$stages.opportunities.revenue",
          },
          totalOpportunity: {
            $sum: 1,
          },
          organization: {
            $first: "$organization",
          },
          year: {
            $first: "$year",
          },
        },
      },
      {
        $group: {
          _id: "$_id.owner._id",
          stages: {
            $push: {
              stage: "$_id.stage",
              totalOpportunity: "$totalOpportunity",
              totalRevenue: "$totalRevenue",
              opportunities: "$opportunities",
            },
          },
          totalRevenue: {
            $sum: "$totalRevenue",
          },
          totalOpportunity: {
            $sum: "$totalOpportunity",
          },
          owner: {
            $first: "$_id.owner",
          },
          organization: {
            $first: "$organization",
          },
          year: {
            $first: "$year",
          },
        },
      },
    ];    

    const aggregate = DashboardSalesPipelineRep.aggregate(agg);

    const reports = await DashboardSalesPipelineRep.aggregatePaginate(
      aggregate,
      paginateOptions
    );

    return reports;
  },
  export: async (opts = {}) => {

    let query = {
      organization: new mongoose.Types.ObjectId(opts.organization),
      year: parseInt(opts.year),
      month: opts.month,
    };

    const agg = [
      {
        $unwind: {
          path: "$stages",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $unwind: {
          path: "$stages.opportunities",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $match: query
      },
      {
        $group: {
          _id: {
            stage: "$stages.stage",
            year: "$year",
            owner: "$owner",
          },
          opportunities: {
            $push: "$stages.opportunities",
          },
          totalRevenue: {
            $sum: "$stages.opportunities.revenue",
          },
          totalOpportunity: {
            $sum: 1,
          },
          organization: {
            $first: "$organization",
          },
          year: {
            $first: "$year",
          },
        },
      },
      {
        $group: {
          _id: "$_id.owner._id",
          stages: {
            $push: {
              stage: "$_id.stage",
              totalOpportunity: "$totalOpportunity",
              totalRevenue: "$totalRevenue",
              opportunities: "$opportunities",
            },
          },
          totalRevenue: {
            $sum: "$totalRevenue",
          },
          totalOpportunity: {
            $sum: "$totalOpportunity",
          },
          owner: {
            $first: "$_id.owner",
          },
          organization: {
            $first: "$organization",
          },
          year: {
            $first: "$year",
          },
        },
      },
      {
        $unwind: {
          path: "$stages",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $unwind: {
          path: "$stages.opportunities",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 0,
          Owner: "$owner.name",
          TotalOpportunity: "$totalOpportunity",
          TotalRevenue: "$totalRevenue",
          Stage: "$stages.stage.name",
          OpportunityName: "$stages.opportunities.name",
          AccountName: "$stages.opportunities.account.name",
          ClosedDate: { $dateToString: { format: "%Y-%m-%d", date: "$stages.opportunities.closedDate" } },
          Revenue: "$stages.opportunities.revenue",
        },
      },
      {
        $sort: {
          Revenue: 1,
        },
      },
    ];

    return DashboardSalesPipelineRep.aggregate(agg);
  },
};

module.exports = DashboardSalesPipelineRepQuery;
