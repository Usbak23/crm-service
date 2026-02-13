const {
  createResponse,
  createResponseForCsv,
} = require("../helpers/httpResponse");
const ReportSalesLeaderboardYearly = require("../models/reportSalesLeaderboardYearly");
const ReportSalesLeaderboardQuarterly = require("../models/reportSalesLeaderboardQuarterly");
const ReportForecastRevenue = require("../models/reportForecastRevenue");

const ReportSalesPipeline = require("../models/reportSalesPipeline");
const ReportSalesPipelineYearly = require("../models/reportSalesPipelineYearly");
const ReportSalesPipelineQuarterly = require("../models/reportSalesPipelineQuarterly");
const LeadSalesRep = require("../models/leadSalesRep");
const ProductRevenue = require("../models/productRevenue")
const LeadPipeline = require("../models/leadPipeline")
const LeadSourceDashboard = require("../models/leadSourceDashboard");

const {
  salesLeaderboardExport,
  salesPipelineExport,
  forecastRevenueExport,
  leadSalesRepExport,
  productRevenueExport,
  leadPipelineExport,
  salesPipelineRepExport,
  leadSourceExport
} = require("../helpers/exportReportCsv");

const DashboardSalesPipelineRep = require("../models/dashboardSalesPipelineRep");

const currentYear = new Date().getFullYear();
const filterMonth = require("../helpers/filterMonth");

const Opportunity = require("../models/opportunity");
const OpportunityContact = require("../models/opportunityContact");
const closedStage = { id: "60581ef11abb4503f0ea3965", name: "Closed" };
const exportToCsv = require("../helpers/exportClosedWonOpportunityToCsv");
const moment = require("moment");
const { getUserData, getUserList } = require("../helpers/getDataFromMainApp");

const reportController = {
  /** sales leaderboard */
  listSalesLeaderboard: async (req, res) => {
    try {
      const opts = {
        search: req.query.search,
        page: req.query.page ? req.query.page : 1,
        limit: req.query.limit ? req.query.limit : 10,
        sortBy: req.query.sortBy,
        year: req.query.closeYear || currentYear,
        quarter: req.query.closeQuarter,
        organization: res.locals.user.organization,
      };

      let listSalesLeaderboard = [];

      if (opts.quarter) {
        listSalesLeaderboard = await ReportSalesLeaderboardQuarterly.search(
          opts
        );
      } else {
        listSalesLeaderboard = await ReportSalesLeaderboardYearly.search(opts);
      }

      createResponse(res, 200, { response: listSalesLeaderboard });
    } catch (error) {
      console.log(error);
      createResponse(res, 500, { error: error });
    }
  },
  exportSalesLeaderboard: async (req, res) => {
    try {
      const opts = {
        year: req.query.closeYear || currentYear,
        quarter: req.query.closeQuarter,
        organization: res.locals.user.organization,
      };

      let listSalesLeaderboard = [];

      if (opts.quarter) {
        listSalesLeaderboard = await ReportSalesLeaderboardQuarterly.export(
          opts
        );
      } else {
        listSalesLeaderboard = await ReportSalesLeaderboardYearly.export(opts);
      }

      const csv = await salesLeaderboardExport(listSalesLeaderboard);

      const filename = `sales-leaderboard-report.csv`;

      createResponseForCsv(res, {
        file: csv,
        filename: filename,
      });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  /** sales pipeline */
  listSalesPipeline: async (req, res) => {
    try {
      const opts = {
        owner: req.query.owner,
        search: req.query.search,
        page: req.query.page ? req.query.page : 1,
        limit: req.query.limit ? req.query.limit : 10,
        sortBy: req.query.sortBy,
        year: req.query.closeYear || currentYear,
        quarter: req.query.closeQuarter,
        organization: res.locals.user.organization,
      };

      let reportSalesPipeline;

      if (opts.quarter) {
        reportSalesPipeline = await ReportSalesPipelineQuarterly.search(opts);
      } else {
        reportSalesPipeline = await ReportSalesPipelineYearly.search(opts);
      }
      createResponse(res, 200, { response: reportSalesPipeline });
    } catch (error) {
      console.log(error);
      createResponse(res, 500, { error: error });
    }
  },

  exportSalesPipeline: async (req, res) => {
    try {
      const opts = {
        organization: res.locals.user.organization,
        year: req.query.closeYear || currentYear,
        quarter: req.query.closeQuarter,
      };

      let listSalesPipeline = [];

      if (opts.quarter) {
        listSalesPipeline = await ReportSalesPipelineQuarterly.export(opts);
      } else {
        listSalesPipeline = await ReportSalesPipelineYearly.export(opts);
      }
      const csv = await salesPipelineExport(listSalesPipeline);

      const filename = `sales-pipeline-report.csv`;

      createResponseForCsv(res, {
        file: csv,
        filename: filename,
      });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  /** forecast revenue */
  listForecastRevenue: async (req, res) => {
    try {
      const opts = {
        owner: req.query.owner,
        search: req.query.search,
        page: req.query.page ? req.query.page : 1,
        limit: req.query.limit ? req.query.limit : 12,
        sortBy: req.query.sortBy,
        year: new Date(req.query.year).getFullYear() || currentYear,
        quarter: req.query.quarter,
        organization: res.locals.user.organization,
      };

      const reportForecastRevenue = await ReportForecastRevenue.search(opts);

      createResponse(res, 200, { response: reportForecastRevenue });
    } catch (error) {
      console.log(error);
      createResponse(res, 500, { error: error });
    }
  },

  exportForecastRevenue: async (req, res) => {
    try {
      const opts = {
        organization: res.locals.user.organization,
        year: new Date(req.query.year).getFullYear() || currentYear,
        quarter: req.query.quarter,
      };

      let listForecastRevenue = [];
      listForecastRevenue = await ReportForecastRevenue.export(opts);

      const csv = await forecastRevenueExport(listForecastRevenue);

      const filename = `forecast-revenue-report.csv`;

      createResponseForCsv(res, {
        file: csv,
        filename: filename,
      });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  /** sales pipeline rep */
  listSalesPipelineRep: async (req, res) => {
    try {
      const opts = {
        search: req.query.search,
        page: req.query.page ? req.query.page : 1,
        limit: req.query.limit ? req.query.limit : 10,
        sortBy: req.query.sortBy,
        year: req.query.year || currentYear,
        month: { $gte: 1, $lt: 13 },
        organization: res.locals.user.organization,
      };

      let optsMonth = filterMonth(req.query);
      opts.month = optsMonth || opts.month;

      let reports = await DashboardSalesPipelineRep.search(opts);

      reports.docs.forEach((element, index) => {
        element.index = opts.page * opts.limit - opts.limit + index;
      });

      createResponse(res, 200, { response: reports });
    } catch (error) {
      console.log(error);
      createResponse(res, 500, { error: error });
    }
  },
  exportSalesPipelineRep: async (req, res) => {
    try {
      const opts = {
        year: req.query.year || currentYear,
        month: { $gte: 1, $lt: 13 },
        organization: res.locals.user.organization,
      };

      let optsMonth = filterMonth(req.query);
      opts.month = optsMonth || opts.month;

      let list = await DashboardSalesPipelineRep.export(opts);

      const csv = await salesPipelineRepExport(list);

      const filename = `sales-pipeline-rep-report.csv`;

      createResponseForCsv(res, {
        file: csv,
        filename: filename,
      });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  /** closed won business */
  listClosedWonBusiness: async (req, res) => {
    try {
      let options = {
        owner: req.query.owner,
        search: req.query.search,
        page: req.query.page ? req.query.page : 1,
        limit: req.query.limit ? req.query.limit : 10,
        sortBy: req.query.sortBy,
        stage: closedStage.id,
        closeStatus: "won",
        closeYear: req.query.closeYear,
        closeQuarter: req.query.closeQuarter,
        organization: res.locals.user.organization,
      };

      let opportunities = await Opportunity.search(options);

      for (const opportunity of opportunities.docs) {
        let contacts = await OpportunityContact.findAll({
          opportunity: opportunity._id,
        });

        if (contacts.length > 0) {
          contacts = contacts.map((contact) => {
            return {
              _id: contact.contact._id,
              name: contact.contact.name,
            };
          });
        }

        opportunity.contacts = contacts;
      }

      let ownerIds = opportunities.docs.map((x) => x.owner);
      let getOwners = await getUserList({
        userIds: ownerIds,
      });

      let owners = getOwners.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      opportunities.docs = opportunities.docs.map((opportunity) => {
        return {
          _id: opportunity._id,
          estimatedRevenue: opportunity.estimatedRevenue,
          actualRevenue: opportunity.actualRevenue
            ? opportunity.actualRevenue
            : 0,
          account: opportunity.account,
          name: opportunity.name,
          type: opportunity.type,
          stage: opportunity.stage,
          estimationDate: opportunity.estimationDate,
          closingDate: opportunity.closingDate,
          owner: owners[opportunity.owner] ? owners[opportunity.owner] : null,
          contacts: opportunity.contacts,
        };
      });

      createResponse(res, 200, { response: opportunities });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  exportClosedWonBusiness: async (req, res) => {
    try {
      let opportunities = await Opportunity.findAll({
        stage: closedStage.id,
        closeStatus: "won",
        closeYear: req.query.closeYear,
        closeQuarter: req.query.closeQuarter,
        organization: res.locals.user.organization,
      });

      for (const opportunity of opportunities) {
        let contacts = await OpportunityContact.findAll({
          opportunity: opportunity._id,
        });

        if (contacts.length > 0) {
          contacts = contacts.map((contact) => {
            return contact.contact.name;
          });
        }

        opportunity.contacts = contacts.join(",");
      }

      let ownerIds = opportunities.map((x) => x.owner);
      let getOwners = await getUserList({
        userIds: ownerIds,
      });

      let owners = getOwners.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      opportunities = opportunities.map((opportunity) => {
        return {
          _id: opportunity._id,
          actualRevenue: opportunity.actualRevenue
            ? opportunity.actualRevenue
            : 0,
          account: opportunity.account,
          name: opportunity.name,
          stage: opportunity.stage,
          closeStatus: opportunity.closeStatus,
          closingDate: moment(opportunity.closingDate).format("MM/DD/YY"),
          owner: owners[opportunity.owner] ? owners[opportunity.owner] : null,
          contacts: opportunity.contacts,
        };
      });

      const csv = await exportToCsv(opportunities);

      const filename = `closed-won-opportunities-report.csv`;

      createResponseForCsv(res, {
        file: csv,
        filename: filename,
      });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  /** lead sales rep */
  listLeadSalesRep: async (req, res) => {
    try {
      const opts = {
        search: req.query.search,
        page: req.query.page ? req.query.page : 1,
        limit: req.query.limit ? req.query.limit : 10,
        sortBy: req.query.sortBy,
        year: req.query.year || currentYear,
        month: { $gte: 1, $lt: 13 },
        organization: res.locals.user.organization,
      };

      let optsMonth = filterMonth(req.query);
      opts.month = optsMonth || opts.month;

      let reports = await LeadSalesRep.searchReport(opts);

      reports.docs.forEach((element, index) => {
        element.index = opts.page * opts.limit - opts.limit + index;
      });

      createResponse(res, 200, { response: reports });
    } catch (error) {
      console.log(error);
      createResponse(res, 500, { error: error });
    }
  },
  exportLeadSalesRep: async (req, res) => {
    try {
      const opts = {
        year: req.query.year || currentYear,
        month: { $gte: 1, $lt: 13 },
        organization: res.locals.user.organization,
      };

      let optsMonth = filterMonth(req.query);
      opts.month = optsMonth || opts.month;

      let list = await LeadSalesRep.export(opts);

      const csv = await leadSalesRepExport(list);

      const filename = `lead-sales-rep.csv`;

      createResponseForCsv(res, {
        file: csv,
        filename: filename,
      });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  /** revenue by product */
  listProductRevenue: async (req, res) => {
    try {
      const opts = {
        search: req.query.search,
        page: req.query.page ? req.query.page : 1,
        limit: req.query.limit ? req.query.limit : 10,
        sortBy: req.query.sortBy,
        year: req.query.year || currentYear,
        organization: res.locals.user.organization,
        month: { $gte: 1, $lt: 13 },
      };

      let optsMonth = filterMonth(req.query);
      opts.month = optsMonth || opts.month;

      let reports = await ProductRevenue.search(opts);

      reports.docs.forEach((element, index) => {
        element.index = opts.page * opts.limit - opts.limit + index;
      });

      createResponse(res, 200, { response: reports });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  exportProductRevenue: async (req, res) => {
    try {
      const opts = {
        year: req.query.closeYear || currentYear,
        organization: res.locals.user.organization,
        month: { $gte: 1, $lt: 13 },
      };

      let optsMonth = filterMonth(req.query);
      opts.month = optsMonth || opts.month;

      let listProductRevenue = await ProductRevenue.export(opts);

      const csv = await productRevenueExport(listProductRevenue);

      const filename = `product-revenue-report.csv`;

      createResponseForCsv(res, {
        file: csv,
        filename: filename,
      });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  /** lead pipeline */
  listLeadPipeline: async (req, res) => {
    try {
      const opts = {
        owner: req.query.owner,
        search: req.query.search,
        page: req.query.page ? req.query.page : 1,
        limit: req.query.limit ? req.query.limit : 10,
        sortBy: req.query.sortBy,
        year: req.query.year || currentYear,
        month: { $gte: 1, $lt: 13 },
        organization: res.locals.user.organization,
      };

      let optsMonth = filterMonth(req.query);
      opts.month = optsMonth || opts.month;

      let reports = await LeadPipeline.search(opts);

      reports.docs.forEach((element, index) => {
        element.index = opts.page * opts.limit - opts.limit + index;
      });

      createResponse(res, 200, { response: reports });
    } catch (error) {
      console.log(error);
      createResponse(res, 500, { error: error });
    }
  },
  exportLeadPipeline: async (req, res) => {
    try {
      const opts = {
        year: req.query.year || currentYear,
        month: { $gte: 1, $lt: 13 },
        organization: res.locals.user.organization,
      };

      let optsMonth = filterMonth(req.query);
      opts.month = optsMonth || opts.month;

      let list = await LeadPipeline.export(opts);

      const csv = await leadPipelineExport(list);

      const filename = `lead-pipeline.csv`;
      res.setHeader("Content-Length", csv.length);
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename=${filename}`);
      res.setHeader("Access-Control-Expose-Headers", "X-Filename");
      res.setHeader("X-Filename", `${filename}`);
      res.send(csv);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  /** lead source */
  listLeadSource: async (req, res) => {
    try {
      const opts = {
        owner: req.query.owner,
        search: req.query.search,
        page: req.query.page ? req.query.page : 1,
        limit: req.query.limit ? req.query.limit : 10,
        sortBy: req.query.sortBy,
        year: req.query.year || currentYear,
        month: { $gte: 1, $lt: 13 },
        organization: res.locals.user.organization,
      };

      let optsMonth = filterMonth(req.query);
      opts.month = optsMonth || opts.month;

      let reports = await LeadSourceDashboard.searchReport(opts);

      reports.docs.forEach((element, index) => {
        element.index = opts.page * opts.limit - opts.limit + index;
      });

      createResponse(res, 200, { response: reports });
    } catch (error) {
      console.log(error);
      createResponse(res, 500, { error: error });
    }
  },
  exportLeadSource: async (req, res) => {
    try {
      const opts = {
        year: req.query.year || currentYear,
        month: { $gte: 1, $lt: 13 },
        organization: res.locals.user.organization,
      };

      let optsMonth = filterMonth(req.query);
      opts.month = optsMonth || opts.month;

      let list = await LeadSourceDashboard.exportReport(opts);

      const csv = await leadSourceExport(list);

      const filename = `lead-source.csv`;
      res.setHeader("Content-Length", csv.length);
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename=${filename}`);
      res.setHeader("Access-Control-Expose-Headers", "X-Filename");
      res.setHeader("X-Filename", `${filename}`);
      res.send(csv);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
};

module.exports = reportController;
