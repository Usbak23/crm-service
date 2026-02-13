const ctrl = require("../controllers/report");
const { userAuth } = require("../middlewares/index");

module.exports = (express) => {
  const Router = express.Router();

  Router.use(userAuth);

  Router.route("/sales-leaderboard").get(ctrl.listSalesLeaderboard);
  Router.route("/sales-leaderboard/export").get(ctrl.exportSalesLeaderboard);
  Router.route("/sales-pipeline").get(ctrl.listSalesPipeline);
  Router.route("/sales-pipeline/export").get(ctrl.exportSalesPipeline);
  Router.route("/forecast-revenue").get(ctrl.listForecastRevenue);
  Router.route("/forecast-revenue/export").get(ctrl.exportForecastRevenue);
  Router.route("/sales-pipeline-rep").get(ctrl.listSalesPipelineRep);
  Router.route("/sales-pipeline-rep/export").get(ctrl.exportSalesPipelineRep);
  Router.route("/closed-won-business").get(ctrl.listClosedWonBusiness);
  Router.route("/closed-won-business/export").get(ctrl.exportClosedWonBusiness);
  Router.route("/product-revenue").get(ctrl.listProductRevenue);
  Router.route("/product-revenue/export").get(ctrl.exportProductRevenue);
  Router.route("/lead-sales-rep").get(ctrl.listLeadSalesRep);
  Router.route("/lead-sales-rep/export").get(ctrl.exportLeadSalesRep);
  Router.route("/lead-pipeline").get(ctrl.listLeadPipeline);
  Router.route("/lead-pipeline/export").get(ctrl.exportLeadPipeline);
  Router.route("/lead-source").get(ctrl.listLeadSource);
  Router.route("/lead-source/export").get(ctrl.exportLeadSource);

  return Router;
};
