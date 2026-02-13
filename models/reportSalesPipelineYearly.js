const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");

const aggregation = require("../aggregates/index")

const reportSalesPipelineYearlySchema = new Schema(
  {
    year: { type: Number, index: true },
    organization: {type: Schema.Types.ObjectId, index: true},
    name: { type: String, index: true },
    totalOpportunity: { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 },
    opportunities: [
      {
        _id: { type: Schema.Types.ObjectId },
        name: { type: String, index: true },
        account: {
          _id: { type: Schema.Types.ObjectId },
          name: { type: String, index: true },
        },
        estimationDate: { type: Date },
        revenue: { type: Number, default: 0 },
        owner: {
          _id: { type: Schema.Types.ObjectId },
          name: { type: String, index: true },
        },
        opportunityType: {
          _id: { type: Schema.Types.ObjectId },
          name: { type: String, index: true },
        },
      },
    ],
  },
  {
    collection: "report_sales_pipeline_yearly"
  }
);

reportSalesPipelineYearlySchema.plugin(idValidator);
reportSalesPipelineYearlySchema.plugin(aggregatePaginate);
reportSalesPipelineYearlySchema.plugin(mongoosePaginate);

mongoose.model("ReportSalesPipelineYearly", reportSalesPipelineYearlySchema);

const ReportSalesPipelineYearly = mongoose.model("ReportSalesPipelineYearly");

const ReportSalesPipelineYearlyQuery = {
  search: async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";

    search = new RegExp(search, "i");

    const maxLimit = (opts.limit > 50 ? 50 : opts.limit);

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ? maxLimit : 10,
      sort: opts.sortBy || "-name",
      lean: true,
      select: "-__v"
    };

    let query = {};

    if (opts.year) {
      query.year = parseInt(opts.year);
    }

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    if (opts.owner) {
      query["opportunities.owner._id"] = new mongoose.Types.ObjectId(opts.owner);
    }

    const aggregate = ReportSalesPipelineYearly.aggregate(
      aggregation.listReportSalesPipeline(query, search)
     )

    const reports = await ReportSalesPipelineYearly.aggregatePaginate(
      aggregate,
      paginateOptions
    );

    return reports;
  },

  createMany: async (params = {}) => {
    return await ReportSalesPipelineYearly.insertMany(params);
  },

  create: async (params = {}) => {
    return await ReportSalesPipelineYearly.create(params);
  },

  deleteMany: async (params = {}) => {
    return await ReportSalesPipelineYearly.deleteMany(params);
  },

  export: async (opts = {}) => {
    let query = {};

    if (opts.year) {
      query.year = parseInt(opts.year);
    }

    if (opts.quarter) {
      query.quarter = opts.quarter;
    }

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    let params = aggregation.exportSalesPipeline
    params.unshift({
      "$match": query,
    })

    return await ReportSalesPipelineYearly.aggregate(params);
  },
};

module.exports = ReportSalesPipelineYearlyQuery;
