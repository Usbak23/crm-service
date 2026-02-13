const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");

const reportForecastRevenueYearlySchema = new Schema(
  {
    organization: Schema.Types.ObjectId,
    year: { type: Number },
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
    collection: "report_forecast_revenue_yearly"
  }
);

reportForecastRevenueYearlySchema.plugin(idValidator);
reportForecastRevenueYearlySchema.plugin(aggregatePaginate);
reportForecastRevenueYearlySchema.plugin(mongoosePaginate);

mongoose.model("ReportForecastRevenueYearly", reportForecastRevenueYearlySchema);

const ReportForecastRevenueYearly = mongoose.model("ReportForecastRevenueYearly");

const ReportForecastRevenueYearlyQuery = {
};

module.exports = ReportForecastRevenueYearlyQuery;
