const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");

const dashboardForecatsRevenueSchema = new Schema(
  {
    organization: Schema.Types.ObjectId,
    date: { type: Date },
    totalRevenue: { type: Number, default: 0 },    
  },
  {
    collection: "dashboard_forecast_revenue"
  }
);

dashboardForecatsRevenueSchema.plugin(idValidator);
dashboardForecatsRevenueSchema.plugin(aggregatePaginate);
dashboardForecatsRevenueSchema.plugin(mongoosePaginate);

mongoose.model("DashboardForecatsRevenue", dashboardForecatsRevenueSchema);

const DashboardForecatsRevenue = mongoose.model("DashboardForecatsRevenue");

const DashboardForecatsRevenueQuery = {
  findAll : async (opts = {}) =>{
    const sortOptions = {
      date : 1
    }
    let query = {
      organization: new mongoose.Types.ObjectId(opts.organization)
    };

    return await DashboardForecatsRevenue.aggregate([
      {
        $match: query,
      },
      {
        $project : { date : { '$dateToString': { 'format': '%Y-%m', 'date': '$date'} } , totalRevenue : 1},
      },
      {
        $sort : sortOptions
      }
    ])
  },
  createMany: async (params = {}) => {
    return await DashboardForecatsRevenue.insertMany(params);
  },
  deleteMany: async (params = {}) => {
    return await DashboardForecatsRevenue.deleteMany(params);
  },
};

module.exports = DashboardForecatsRevenueQuery;
