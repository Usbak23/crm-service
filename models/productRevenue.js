const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");

const aggregation = require("../aggregates/index");

const productRevenueSchema = new Schema(
  {
    organization: {
      type: Schema.Types.ObjectId,
      index: true,
    },
    totalRecords: { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 },
    year: { type: Number, index: true },
    month: { type: Number, index: true },
    products: [
      {
        product: {
          _id: { type: Schema.Types.ObjectId },
          name: { type: String, index: true },
        },
        totalRecords: { type: Number, default: 0 },
        totalRevenue: { type: Number, default: 0 },
        opportunities: [
          {
            _id: { type: Schema.Types.ObjectId },
            name: { type: String, index: true },
            account: {
              _id: { type: Schema.Types.ObjectId },
              name: { type: String, index: true },
            },
            closedDate: { type: Date },
            revenue: { type: Number, default: 0 },
            qty: Number,
          },
        ],
      },
    ],
  },
  {
    collection: "products_revenue",
  }
);

productRevenueSchema.plugin(idValidator);
productRevenueSchema.plugin(aggregatePaginate);
productRevenueSchema.plugin(mongoosePaginate);

mongoose.model("ProductRevenue", productRevenueSchema);

const ProductRevenue = mongoose.model("ProductRevenue");

const ProductRevenueQuery = {
  search: async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";

    search = new RegExp(search, "i");

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
      sort: opts.sortBy || "month year",
      lean: true,
      select: "-__v",
    };

    let query = {};

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    if (opts.year) {
      query.year = parseInt(opts.year);
    }

    if (opts.month) {
      query.month = opts.month;
    }

    const aggregate = ProductRevenue.aggregate(
      aggregation.listReportProductRevenue(query, search)
    );

    const reports = await ProductRevenue.aggregatePaginate(
      aggregate,
      paginateOptions
    );

    return reports;
  },

  createMany: async (params = {}) => {
    return await ProductRevenue.insertMany(params);
  },
  create: async (params = {}) => {
    return await ProductRevenue.create(params);
  },

  deleteMany: async (params = {}) => {
    return await ProductRevenue.deleteMany(params);
  },

  findOne: async (opts = {}) => {
    let query = {
      organization: new mongoose.Types.ObjectId(opts.organization),
      year: parseInt(opts.year),
    };

    let params = aggregation["dashboardProductRevenue"];
    params.unshift({
      $match: query,
    });

    const productRevenue = await ProductRevenue.aggregate(params);
    return productRevenue[0] || null;
  },
  export: async (opts = {}) => {
    let query = {
      organization: new mongoose.Types.ObjectId(opts.organization),
      year: parseInt(opts.year),
    };

    if (opts.month) {
      query.month = opts.month;
    }

    let params = aggregation["exportProductRevenue"];
    params.unshift({
      $match: query,
    });

    return await ProductRevenue.aggregate(params);
  },
};

module.exports = ProductRevenueQuery;
