const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");

const dashboardProductRevenueSchema = new Schema(
  {
    organization: Schema.Types.ObjectId,
    productRevenue: { type: Number, default: 0 },
    year: Number,
    topProductRevenue: { type: Number, default: 0 },
    products: [
      {
        product: {
          _id: { type: Schema.Types.ObjectId },
          name: { type: String },
        },
        productRevenue: { type: Number, default: 0 },
        percentage: Number,
      }
    ],
  },
  {
    collection: "dashboard_products_revenue",
  }
);

dashboardProductRevenueSchema.plugin(idValidator);
dashboardProductRevenueSchema.plugin(aggregatePaginate);
dashboardProductRevenueSchema.plugin(mongoosePaginate);

mongoose.model("DashboardProductRevenue", dashboardProductRevenueSchema);

const DashboardProductRevenue = mongoose.model("DashboardProductRevenue");

const DashboardProductRevenueQuery = {
  findOne: async (opts = {}) => {
    let query = {
      organization: new mongoose.Types.ObjectId(opts.organization),
      year: parseInt(opts.year)
    };

    return DashboardProductRevenue.findOne(query)
      .select("-__v -_id -organization")
  },

  createMany: async (params = {}) => {
    return await DashboardProductRevenue.insertMany(params);
  },

  deleteMany: async (params = {}) => {
    return await DashboardProductRevenue.deleteMany(params);
  },
};

module.exports = DashboardProductRevenueQuery;
