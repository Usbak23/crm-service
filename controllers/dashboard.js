const { getUserData, getUserList } = require("../helpers/getDataFromMainApp");
const Opportunity = require("../models/opportunity");
const Product = require("../models/product");
const Lead = require("../models/lead");

/** Closed Won */
const DashboardClosedWonYearly = require("../models/dashboardClosedWonYearly");
const DashboardClosedWonQuarterly = require("../models/dashboardClosedWonQuarterly");

/** Sales Leaderboard */
const ReportSalesLeaderboard = require("../models/reportSalesLeaderboard");
const ReportSalesLeaderboardYearly = require("../models/reportSalesLeaderboardYearly");
const ReportSalesLeaderboardQuarterly = require("../models/reportSalesLeaderboardQuarterly");
const DashboardSalesLeaderboardYearly = require("../models/dashboardSalesLeaderboardYearly");
const DashboardSalesLeaderboardQuarterly = require("../models/dashboardSalesLeaderboardQuarterly");

const Dashboard = require("../models/dashboard");

/** Forecast Revenue */
const DashboardForecastRevenue = require("../models/dashboardForecastRevenue");

// Sales Pipeline
const DashboardSalesPipeline = require("../models/dashboardSalesPipeline");
const ReportSalesPipeline = require("../models/reportSalesPipeline");
const ReportSalesPipelineYearly = require("../models/reportSalesPipelineYearly");
const ReportSalesPipelineQuarterly = require("../models/reportSalesPipelineQuarterly");

// Sales Pipeline Rep
const DashboardSalesPipelineRep = require("../models/dashboardSalesPipelineRep");

// Product Revenue
const ProductRevenue = require("../models/productRevenue");

// Lead by Sales Rep
LeadSalesRep = require("../models/leadSalesRep");

//Lead Pipeline
LeadPipeline = require("../models/leadPipeline");

// Leads by Source
LeadSourceDashboard = require("../models/leadSourceDashboard");

const { createResponse } = require("../helpers/httpResponse");
const ReportForecastRevenueQuery = require("../models/reportForecastRevenue");
const currentYear = new Date().getFullYear();

const filterMonth = require("../helpers/filterMonth");
const { connect } = require("mongoose");

const dashboardController = {
  getOpportunityClosedYears: async (req, res) => {
    try {
      let years = await Opportunity.getClosedYears(req.query);

      if (!years) {
        years = [currentYear];
      }

      createResponse(res, 200, { response: years });
    } catch (error) {
      console.log(error);
      createResponse(res, 500, { error: error });
    }
  },

  /** closed won business */
  getClosedWonBusiness: async (req, res) => {
    try {
      const dashboard = await Dashboard.findOne({
        organization: res.locals.user.organization,
        name: "Closed Won Business",
      });

      opts = {
        organization: res.locals.user.organization,
        year: req.query.closeYear || currentYear,
      };

      if (dashboard) {
        let docs = [];
        if (req.query.closeQuarter) {
          opts.quarter = req.query.closeQuarter;
          docs = await DashboardClosedWonQuarterly.findAll(opts);
        } else {
          docs = await DashboardClosedWonYearly.findAll(opts);
        }

        dashboard.docs = docs.length > 0 ? docs[0] : [];
      }

      createResponse(res, 200, { response: dashboard });
    } catch (error) {
      console.log(error);
      createResponse(res, 500, { error: error });
    }
  },
  syncClosedWonBusiness: async (req, res) => {
    try {
      const opts = {
        organization: res.locals.user.organization,
      };

      /** dashboard year*/
      let dashboardClosedWonYearly =
        await Opportunity.syncDashboardClosedWonYearly(opts);
      await DashboardClosedWonYearly.deleteMany(opts);
      await DashboardClosedWonYearly.create(dashboardClosedWonYearly);

      /** dashboard quarter*/
      let dashboardClosedWonQuarterly =
        await Opportunity.syncDashboardClosedWonQuarterly(opts);
      await DashboardClosedWonQuarterly.deleteMany(opts);
      await DashboardClosedWonQuarterly.create(dashboardClosedWonQuarterly);

      /** Set updated date */
      dashboardUpdate = await Dashboard.updateUpsert({
        organization: res.locals.user.organization,
        name: "Closed Won Business",
      });
      dashboard = await Dashboard.findOne({
        organization: res.locals.user.organization,
        name: "Closed Won Business",
      });

      createResponse(res, 200, { response: dashboard });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  /** sales leaderboard */
  getSalesLeaderboard: async (req, res) => {
    try {
      const dashboard = await Dashboard.findOne({
        organization: res.locals.user.organization,
        name: "Sales Leaderboard",
      });

      opts = {
        organization: res.locals.user.organization,
        year: req.query.year || currentYear,
        totalRevenueWon: { $ne: 0 },
      };

      let docs = [];

      if (req.query.quarter) {
        opts.quarter = req.query.quarter;
        docs = await DashboardSalesLeaderboardQuarterly.findAll(opts);
      } else {
        docs = await DashboardSalesLeaderboardYearly.findAll(opts);
      }

      dashboard.docs = docs;

      createResponse(res, 200, { response: dashboard });
    } catch (error) {
      console.log(error);
      createResponse(res, 500, { error: error });
    }
  },
  syncSalesLeaderboard: async (req, res) => {
    try {
      const opts = {
        organization: res.locals.user.organization,
      };

      /** report all */
      let reportSalesLeaderboard = await Opportunity.syncReportSalesLeaderboard(
        opts
      );
      let ownerIds = reportSalesLeaderboard.map((x) => x.owner);
      let getOwners = await getUserList({
        userIds: ownerIds,
      });
      let owners = getOwners.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});
      reportSalesLeaderboard.forEach((data, i) => {
        data.owner = owners[data.owner] ? owners[data.owner] : null;
      });
      await ReportSalesLeaderboard.deleteMany(opts);
      await ReportSalesLeaderboard.create(reportSalesLeaderboard);

      /** report yearly */
      let reportSalesLeaderboardYearly =
        await Opportunity.syncReportSalesLeaderboardYearly(opts);
      let ownerIdsReportYearly = reportSalesLeaderboardYearly.map(
        (x) => x.owner
      );
      let getOwnersReportYearly = await getUserList({
        userIds: ownerIdsReportYearly,
      });
      let ownersReportYearly = getOwnersReportYearly.response.reduce(
        (acc, val) => {
          return { ...acc, [val._id]: val };
        },
        {}
      );
      reportSalesLeaderboardYearly.forEach((data, i) => {
        data.owner = ownersReportYearly[data.owner]
          ? ownersReportYearly[data.owner]
          : null;
      });
      await ReportSalesLeaderboardYearly.deleteMany(opts);
      await ReportSalesLeaderboardYearly.create(reportSalesLeaderboardYearly);

      /** report quarterly */
      let reportSalesLeaderboardQuarterly =
        await Opportunity.syncReportSalesLeaderboardQuarterly(opts);
      let ownerIdsReportQuarterly = reportSalesLeaderboardQuarterly.map(
        (x) => x.owner
      );
      let getOwnersReportQuarterly = await getUserList({
        userIds: ownerIdsReportQuarterly,
      });
      let ownersReportQuarterly = getOwnersReportQuarterly.response.reduce(
        (acc, val) => {
          return { ...acc, [val._id]: val };
        },
        {}
      );
      reportSalesLeaderboardQuarterly.forEach((data, i) => {
        data.owner = ownersReportQuarterly[data.owner]
          ? ownersReportQuarterly[data.owner]
          : null;
      });
      await ReportSalesLeaderboardQuarterly.deleteMany(opts);
      await ReportSalesLeaderboardQuarterly.create(
        reportSalesLeaderboardQuarterly
      );

      /** dashboard year*/
      let dashboardSalesLeaderboardYearly =
        await Opportunity.syncDashboardSalesLeaderboardYearly(opts);
      let ownerIdsDashboardYearly = dashboardSalesLeaderboardYearly.map(
        (x) => x.owner
      );
      let getOwnersDashboardYearly = await getUserList({
        userIds: ownerIdsDashboardYearly,
      });
      let ownersDashboardYearly = getOwnersDashboardYearly.response.reduce(
        (acc, val) => {
          return { ...acc, [val._id]: val };
        },
        {}
      );
      dashboardSalesLeaderboardYearly.forEach((data, i) => {
        data.owner = ownersDashboardYearly[data.owner]
          ? ownersDashboardYearly[data.owner]
          : null;
      });
      await DashboardSalesLeaderboardYearly.deleteMany(opts);
      await DashboardSalesLeaderboardYearly.create(
        dashboardSalesLeaderboardYearly
      );

      /** dashboard quarter*/
      let dashboardSalesLeaderboardQuarterly =
        await Opportunity.syncDashboardSalesLeaderboardQuarterly(opts);
      let ownerIdsDashboardQuarterly = dashboardSalesLeaderboardQuarterly.map(
        (x) => x.owner
      );
      let getOwnersDashboardQuarterly = await getUserList({
        userIds: ownerIdsDashboardQuarterly,
      });
      let ownersDashboardQuarterly =
        getOwnersDashboardQuarterly.response.reduce((acc, val) => {
          return { ...acc, [val._id]: val };
        }, {});
      dashboardSalesLeaderboardQuarterly.forEach((data, i) => {
        data.owner = ownersDashboardQuarterly[data.owner]
          ? ownersDashboardQuarterly[data.owner]
          : null;
      });
      await DashboardSalesLeaderboardQuarterly.deleteMany(opts);
      await DashboardSalesLeaderboardQuarterly.create(
        dashboardSalesLeaderboardQuarterly
      );

      /** Set updated date */
      dashboardUpdate = await Dashboard.updateUpsert({
        organization: res.locals.user.organization,
        name: "Sales Leaderboard",
      });
      dashboard = await Dashboard.findOne({
        organization: res.locals.user.organization,
        name: "Sales Leaderboard",
      });

      createResponse(res, 200, { response: dashboard });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  /** sales pipeline */
  syncSalesPipeline: async (req, res) => {
    try {
      const opts = {
        organization: res.locals.user.organization,
      };

      //sync dashboard
      let salesPipelineDashboard = await Opportunity.syncDashboardSalesPipeline(
        opts
      );
      await DashboardSalesPipeline.deleteMany(opts);
      await DashboardSalesPipeline.create(salesPipelineDashboard);

      //sync report
      let salesPipelineReport = await Opportunity.syncReportSalesPipeline(opts);
      await ReportSalesPipeline.deleteMany(opts);
      await ReportSalesPipeline.createMany(salesPipelineReport);

      //sync report yearly
      let salesPipelineReportYearly =
        await Opportunity.syncReportSalesPipelineYearly(opts);
      await ReportSalesPipelineYearly.deleteMany(opts);
      await ReportSalesPipelineYearly.createMany(salesPipelineReportYearly);

      //sync report quarterly
      let salesPipelineReportQuarterly =
        await Opportunity.syncReportSalesPipelineQuarterly(opts);
      await ReportSalesPipelineQuarterly.deleteMany(opts);
      await ReportSalesPipelineQuarterly.createMany(
        salesPipelineReportQuarterly
      );

      /** Set updated date */
      dashboardUpdate = await Dashboard.updateUpsert({
        organization: res.locals.user.organization,
        name: "Sales Pipeline",
      });

      let dashboard = await Dashboard.findOne({
        organization: res.locals.user.organization,
        name: "Sales Pipeline",
      });
      createResponse(res, 200, { response: dashboard });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  getSalesPipeline: async (req, res) => {
    try {
      let dashboard = await Dashboard.findOne({
        organization: res.locals.user.organization,
        name: "Sales Pipeline",
      });

      let opts = {
        organization: res.locals.user.organization,
        year: req.query.year || currentYear,
        month: { $gte: 1, $lt: 13 },
      };

      let optsMonth = filterMonth(req.query);
      opts.month = optsMonth || opts.month;

      let salesPipeline = await DashboardSalesPipeline.findAll(opts);

      if (salesPipeline != 0) {
        salesPipeline[0].updatedDate = dashboard.updatedDate;
      }

      createResponse(res, 200, { response: salesPipeline[0] });
    } catch (error) {
      console.log(error);
      createResponse(res, 500, { error: error });
    }
  },

  /** forecast revenue */
  syncForecastRevenue: async (req, res) => {
    try {
      const opts = {
        organization: res.locals.user.organization,
      };

      /** report all */
      let ownerIds = [];
      const reportForecastRevenue = await Opportunity.syncReportForecastRevenue(
        opts
      );
      for (const forecastReport of reportForecastRevenue) {
        for (const opportunity of forecastReport.opportunities) {
          ownerIds.push(opportunity.owner);
        }
      }

      let getOwners = await getUserList({
        userIds: ownerIds,
      });
      let owners = getOwners.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});
      reportForecastRevenue.forEach((data) => {
        data.opportunities.forEach((opportunity) => {
          opportunity.owner = owners[opportunity.owner]
            ? owners[opportunity.owner]
            : null;
        });
      });
      await ReportForecastRevenueQuery.deleteMany(opts);
      await ReportForecastRevenueQuery.createMany(reportForecastRevenue);

      const dashboardForecastRevenue =
        await Opportunity.syncDashboardForecastRevenue(opts);
      await DashboardForecastRevenue.deleteMany(opts);
      await DashboardForecastRevenue.createMany(dashboardForecastRevenue);

      await Dashboard.updateUpsert({
        organization: res.locals.user.organization,
        name: "Forecast Revenue",
      });

      const dashboard = await Dashboard.findOne({
        organization: res.locals.user.organization,
        name: "Forecast Revenue",
      });

      createResponse(res, 200, { response: dashboard });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  getForecastRevenue: async (req, res) => {
    try {
      const dashboard = await Dashboard.findOne({
        name: "Forecast Revenue",
        organization: res.locals.user.organization,
      });

      const opts = {
        organization: res.locals.user.organization,
      };

      if (dashboard) {
        const forecastRevenue = await DashboardForecastRevenue.findAll(opts);
        dashboard.docs = forecastRevenue || [];
      }

      createResponse(res, 200, { response: dashboard });
    } catch (error) {
      console.log(error);
      createResponse(res, 500, { error: error });
    }
  },

  /** sales pipeline rep*/
  getSalesPipelineRep: async (req, res) => {
    try {
      const dashboard = await Dashboard.findOne({
        organization: res.locals.user.organization,
        name: "Sales Pipeline Rep",
      });

      opts = {
        organization: res.locals.user.organization,
        year: req.query.year || currentYear,
        month: { $gte: 1, $lt: 13 },
      };

      let optsMonth = filterMonth(req.query);
      opts.month = optsMonth || opts.month;

      if (dashboard) {
        let docs = await DashboardSalesPipelineRep.findAll(opts);
        dashboard.docs = docs;
      }

      createResponse(res, 200, { response: dashboard });
    } catch (error) {
      console.log(error);
      createResponse(res, 500, { error: error });
    }
  },
  syncSalesPipelineRep: async (req, res) => {
    try {
      const updatedDate = new Date();

      const opts = {
        organization: res.locals.user.organization,
      };

      /** dashboard*/
      let dashboardSalesPipelineRep = await Opportunity.sync(
        "salesPipelineRep",
        opts
      );

      let ownerIds = dashboardSalesPipelineRep.map((x) => x.owner);
      let getOwners = await getUserList({
        userIds: ownerIds,
      });
      let owners = getOwners.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});
      dashboardSalesPipelineRep.forEach((data, i) => {
        data.owner = owners[data.owner] ? owners[data.owner] : null;
        data.updatedDate = updatedDate;
      });

      opts.updatedDate = { $ne: updatedDate };

      await DashboardSalesPipelineRep.deleteMany(opts);
      await DashboardSalesPipelineRep.create(dashboardSalesPipelineRep);

      /** Set updated date */
      dashboardUpdate = await Dashboard.updateUpsert({
        organization: res.locals.user.organization,
        name: "Sales Pipeline Rep",
      });
      dashboard = await Dashboard.findOne({
        organization: res.locals.user.organization,
        name: "Sales Pipeline Rep",
      });

      createResponse(res, 200, { response: dashboard });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  // product revenue
  syncProductRevenue: async (req, res) => {
    try {
      const opts = {
        organization: res.locals.user.organization,
      };

      let productRevenue = await Product.sync("productRevenue", opts);

      await ProductRevenue.deleteMany(opts);
      await ProductRevenue.createMany(productRevenue);

      /** Set updated date */
      dashboardUpdate = await Dashboard.updateUpsert({
        organization: res.locals.user.organization,
        name: "Product Revenue",
      });
      dashboard = await Dashboard.findOne({
        organization: res.locals.user.organization,
        name: "Product Revenue",
      });

      createResponse(res, 200, { response: dashboard });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  getProductRevenue: async (req, res) => {
    try {
      const dashboard = await Dashboard.findOne({
        organization: res.locals.user.organization,
        name: "Product Revenue",
      });

      opts = {
        organization: res.locals.user.organization,
        year: req.query.year || currentYear,
      };

      if (dashboard) {
        let docs = await ProductRevenue.findOne(opts);
        dashboard.docs = docs || null;
      }

      createResponse(res, 200, { response: dashboard });
    } catch (error) {
      console.log(error);
      createResponse(res, 500, { error: error });
    }
  },

  /** lead by sales rep*/
  getLeadSalesRep: async (req, res) => {
    try {
      const dashboard = await Dashboard.findOne({
        organization: res.locals.user.organization,
        name: "Lead by Sales Rep",
      });

      opts = {
        organization: res.locals.user.organization,
        year: req.query.year || currentYear,
        month: { $gte: 1, $lt: 13 },
      };

      let optsMonth = filterMonth(req.query);
      opts.month = optsMonth || opts.month;

      if (dashboard) {
        let docs = await LeadSalesRep.getDashboard(opts);
        dashboard.docs = docs;
      }

      createResponse(res, 200, { response: dashboard });
    } catch (error) {
      console.log(error);
      createResponse(res, 500, { error: error });
    }
  },

  syncLeadSalesRep: async (req, res) => {
    try {
      const opts = {
        organization: res.locals.user.organization,
      };

      /** dashboard*/
      let leadSalesRep = await Lead.sync("leadSalesRep", opts);

      let ownerIds = leadSalesRep.map((x) => x.owner);
      let getOwners = await getUserList({
        userIds: ownerIds,
      });
      let owners = getOwners.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});
      leadSalesRep.forEach((data, i) => {
        data.owner = owners[data.owner] ? owners[data.owner] : null;
      });

      await LeadSalesRep.deleteMany(opts);
      await LeadSalesRep.create(leadSalesRep);

      /** Set updated date */
      dashboardUpdate = await Dashboard.updateUpsert({
        organization: res.locals.user.organization,
        name: "Lead by Sales Rep",
      });
      dashboard = await Dashboard.findOne({
        organization: res.locals.user.organization,
        name: "Lead by Sales Rep",
      });

      createResponse(res, 200, { response: dashboard });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  /** lead pipeline*/
  getLeadPipeline: async (req, res) => {
    try {
      const dashboard = await Dashboard.findOne({
        organization: res.locals.user.organization,
        name: "Lead Pipeline",
      });

      opts = {
        organization: res.locals.user.organization,
        year: req.query.year || currentYear,
        month: { $gte: 1, $lt: 13 },
      };

      let optsMonth = filterMonth(req.query);
      opts.month = optsMonth || opts.month;

      if (dashboard) {
        let docs = await LeadPipeline.getDashboard(opts);
        dashboard.docs = docs;
      }

      createResponse(res, 200, { response: dashboard });
    } catch (error) {
      console.log(error);
      createResponse(res, 500, { error: error });
    }
  },
  syncLeadPipeline: async (req, res) => {
    try {
      const opts = {
        organization: res.locals.user.organization,
      };

      /** dashboard*/
      let leadPipeline = await Lead.sync("leadPipeline", opts);

      let ownerIds = [];
      for (const pipeline of leadPipeline) {
        for (const leads of pipeline.leads) {
          ownerIds.push(leads.owner);
        }
      }
      let getOwners = await getUserList({
        userIds: ownerIds,
      });
      let owners = getOwners.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});
      leadPipeline.forEach((data, i) => {
        data.leads.forEach((lead) => {
          lead.owner = owners[lead.owner] ? owners[lead.owner] : null;
        });
      });

      await LeadPipeline.deleteMany(opts);
      await LeadPipeline.create(leadPipeline);

      /** Set updated date */
      dashboardUpdate = await Dashboard.updateUpsert({
        organization: res.locals.user.organization,
        name: "Lead Pipeline",
      });
      dashboard = await Dashboard.findOne({
        organization: res.locals.user.organization,
        name: "Lead Pipeline",
      });

      createResponse(res, 200, { response: dashboard });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  /** Leads by Source*/
  getLeadSource: async (req, res) => {
    try {
      const dashboard = await Dashboard.findOne({
        organization: res.locals.user.organization,
        name: "Leads by Source",
      });

      opts = {
        organization: res.locals.user.organization,
        year: req.query.year || currentYear,
        month: { $gte: 1, $lt: 13 },
      };

      let optsMonth = filterMonth(req.query);
      opts.month = optsMonth || opts.month;

      if (dashboard) {
        let docs = await LeadSourceDashboard.getDashboard(opts);
        dashboard.docs = docs;
      }

      createResponse(res, 200, { response: dashboard });
    } catch (error) {
      console.log(error);
      createResponse(res, 500, { error: error });
    }
  },
  syncLeadSource: async (req, res) => {
    try {
      const opts = {
        organization: res.locals.user.organization,
      };

      /** dashboard*/
      let leadSource = await Lead.sync("leadSource", opts);

      let ownerIds = [];
      for (const pipeline of leadSource) {
        for (const leads of pipeline.leads) {
          ownerIds.push(leads.owner);
        }
      }
      let getOwners = await getUserList({
        userIds: ownerIds,
      });
      let owners = getOwners.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});
      leadSource.forEach((data, i) => {
        data.leads.forEach((lead) => {
          lead.owner = owners[lead.owner] ? owners[lead.owner] : null;
        });
      });

      await LeadSourceDashboard.deleteMany(opts);
      await LeadSourceDashboard.create(leadSource);

      /** Set updated date */
      dashboardUpdate = await Dashboard.updateUpsert({
        organization: res.locals.user.organization,
        name: "Leads by Source",
      });
      dashboard = await Dashboard.findOne({
        organization: res.locals.user.organization,
        name: "Leads by Source",
      });

      createResponse(res, 200, { response: dashboard });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
};

module.exports = dashboardController;
