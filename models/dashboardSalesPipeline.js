const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");
const dashboardSalesPipelineSchema = new Schema(
  {
    organization: Schema.Types.ObjectId,
    year: { type: Number },
    month: { type: Number },
    totalOpportunity: { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 },
    stage: {
      _id: { type: Schema.Types.ObjectId },
      name: { type: String },
    },
  },
  {
    collection: "dashboard_sales_pipeline",
  }
);

dashboardSalesPipelineSchema.plugin(idValidator);
dashboardSalesPipelineSchema.plugin(aggregatePaginate);
dashboardSalesPipelineSchema.plugin(mongoosePaginate);

mongoose.model("DashboardSalesPipeline", dashboardSalesPipelineSchema);

const DashboardSalesPipeline = mongoose.model("DashboardSalesPipeline");

const DashboardSalesPipelineQuery = {
  findAll: async (opts = {}) => {
    let query = {
      organization: new mongoose.Types.ObjectId(opts.organization),
      year: parseInt(opts.year),
      month: opts.month,
    };

    return await DashboardSalesPipeline.aggregate([
      {
        $match: query,
      },
      {
        $group: {
          _id: {
            stage: "$stage",
            organization: "$organization",
          },
          totalOpportunity: {
            $sum: "$totalOpportunity",
          },
          totalRevenue: {
            $sum: "$totalRevenue",
          },
          year: {
            $first: "$year",
          },
        },
      },
      {
        $group: {
          _id: {
            organization: "$_id.organization",
          },
          totalOpportunity: {
            $sum: "$totalOpportunity",
          },
          totalRevenue: {
            $sum: "$totalRevenue",
          },
          year: {
            $first: "$year",
          },
          stages: {
            $push: {
              _id: "$_id.stage._id",
              name: "$_id.stage.name",
              totalRevenue: "$totalRevenue",
              totalOpportunity: "$totalOpportunity",
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          totalOpportunity: 1,
          totalRevenue: 1,
          stages: 1,
          year: 1,
          organization: "$_id.organization",
        },
      },
    ]);
  },

  create: async (params = {}) => {
    return await DashboardSalesPipeline.create(params);
  },

  deleteMany: async (params = {}) => {
    return await DashboardSalesPipeline.deleteMany(params);
  },
};

module.exports = DashboardSalesPipelineQuery;
