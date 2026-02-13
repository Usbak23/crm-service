const ctrl = require("../controllers/dashboard");
const { userAuth } = require("../middlewares/index");

module.exports = (express) => {
  const Router = express.Router();

  Router.use(userAuth);

  Router.route("/closed-years").get(ctrl.getOpportunityClosedYears);

  /** sync */
  Router.route("/closed-won-business/sync").get(ctrl.syncClosedWonBusiness);
  Router.route("/sales-leaderboards/sync").get(ctrl.syncSalesLeaderboard);
  Router.route("/sales-pipeline/sync").get(ctrl.syncSalesPipeline);
  Router.route("/forecast-revenue/sync").get(ctrl.syncForecastRevenue);
  Router.route("/sales-pipeline-rep/sync").get(ctrl.syncSalesPipelineRep);
  Router.route("/product-revenue/sync").get(ctrl.syncProductRevenue);
  Router.route("/lead-sales-rep/sync").get(ctrl.syncLeadSalesRep);
  Router.route("/lead-pipeline/sync").get(ctrl.syncLeadPipeline);
  Router.route("/lead-source/sync").get(ctrl.syncLeadSource);

  /** get */
  Router.route("/closed-won-business").get(ctrl.getClosedWonBusiness);
  Router.route("/sales-leaderboards").get(ctrl.getSalesLeaderboard);
  Router.route("/sales-pipeline").get(ctrl.getSalesPipeline);
  Router.route("/forecast-revenue").get(ctrl.getForecastRevenue);
  Router.route("/sales-pipeline-rep").get(ctrl.getSalesPipelineRep);
  Router.route("/product-revenue").get(ctrl.getProductRevenue);
  Router.route("/lead-sales-rep").get(ctrl.getLeadSalesRep);
  Router.route("/lead-pipeline").get(ctrl.getLeadPipeline);
  Router.route("/lead-source").get(ctrl.getLeadSource);

  return Router;
};
