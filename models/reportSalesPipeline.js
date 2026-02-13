const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");

const reportSalesPipelineSchema = new Schema(
  {
    organization: Schema.Types.ObjectId,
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
        estimationDate: { type: Date },
        revenue: { type: Number, default: 0 },
        owner: {
          _id: { type: Schema.Types.ObjectId },
          name: { type: String },
        },
        opportunityType: {
          _id: { type: Schema.Types.ObjectId },
          name: { type: String },
        },
      },
    ],
  },
  {
    collection: "report_sales_pipeline",
  }
);

reportSalesPipelineSchema.plugin(idValidator);
reportSalesPipelineSchema.plugin(aggregatePaginate);
reportSalesPipelineSchema.plugin(mongoosePaginate);

mongoose.model("ReportSalesPipeline", reportSalesPipelineSchema);

const ReportSalesPipeline = mongoose.model("ReportSalesPipeline");

const ReportSalesPipelineQuery = {
  search: async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";

    search = new RegExp(search, "i");

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
      sort: opts.sortBy || "-name",
      lean: true,
      select: "-__v"
    };

    let query = {};

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }
    
    const aggregate = ReportSalesPipeline.aggregate([
      {
        '$unwind': {
          'path': '$opportunities', 
          'preserveNullAndEmptyArrays': true
        }
      }, {
        '$match': {
          $and: [
            query,
            {
              $or: [
                { name: search },
                { "opportunities.name": search },
                { "opportunities.account.name": search },
                { "opportunities.owner.name": search },
                { "opportunities.type.name": search },
              ],
            }
          ],
        },
      }, {
        '$group': {
          '_id': '$_id', 
          'totalOpportunity': {
            '$first': '$totalOpportunity'
          }, 
          'totalRevenue': {
            '$first': '$totalRevenue'
          }, 
          'name': {
            '$first': '$name'
          }, 
          'organization': {
            '$first': '$organization'
          },
          'opportunities': {
            '$push': '$opportunities'
          }
        }
      }
    ])

    const reports = await ReportSalesPipeline.aggregatePaginate(
      aggregate,
      paginateOptions
    )

    return reports;
  },
  createMany: async (params = {}) => {
    return await ReportSalesPipeline.insertMany(params);
  },
  create: async (params = {}) => {
    return await ReportSalesPipeline.create(params);
  },

  deleteMany: async (params = {}) => {
    return await ReportSalesPipeline.deleteMany(params);
  },
};

module.exports = ReportSalesPipelineQuery;
