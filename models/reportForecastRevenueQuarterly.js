const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");

const reportForecastRevenueQuarterlySchema = new Schema(
  {
    organization: Schema.Types.ObjectId,
    year: { type: Number },
    quarter: { type: String, enum: ["first", "second", "third", "fourth"] },
    month: { type: String },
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
        actualRevenue: { type: Number, default: 0 },
        owner: {
          _id: { type: Schema.Types.ObjectId },
          name: { type: String },
        },
        stage: {
          _id: { type: Schema.Types.ObjectId },
          name: { type: String },
        },
      },
    ],
  },
  {
    collection: "report_forecast_revenue_quarterly",
  }
);

reportForecastRevenueQuarterlySchema.plugin(idValidator);
reportForecastRevenueQuarterlySchema.plugin(aggregatePaginate);
reportForecastRevenueQuarterlySchema.plugin(mongoosePaginate);

mongoose.model(
  "ReportForecastRevenueQuarterly",
  reportForecastRevenueQuarterlySchema
);

const ReportForecastRevenueQuarterly = mongoose.model(
  "ReportForecastRevenueQuarterly"
);

const ReportForecastRevenueQuarterlyQuery = {};

module.exports = ReportForecastRevenueQuarterlyQuery;
