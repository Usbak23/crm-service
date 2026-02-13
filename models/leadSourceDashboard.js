const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");

const LeadSourceDashboardSchema = new Schema(
  {
    organization: Schema.Types.ObjectId,
    year: { type: Number },
    month: { type: Number },
    source: {
      _id: { type: Schema.Types.ObjectId },
      name: { type: String },
    },
    totalLeads: { type: Number, default: 0 },
    leads: [
      {
        _id: { type: Schema.Types.ObjectId },
        name: { type: String },
        title: { type: String },
        phone: { type: String },
        email: { type: String },
        companyName: { type: String },
        owner: {
          _id: { type: Schema.Types.ObjectId },
          name: { type: String },
        },
        status: {
          _id: { type: Schema.Types.ObjectId },
          name: { type: String },
        },
      },
    ],
  },
  {
    collection: "lead_source_dashboard",
  }
);

LeadSourceDashboardSchema.plugin(idValidator);
LeadSourceDashboardSchema.plugin(aggregatePaginate);
LeadSourceDashboardSchema.plugin(mongoosePaginate);

mongoose.model("LeadSourceDashboard", LeadSourceDashboardSchema);

const LeadSourceDashboard = mongoose.model("LeadSourceDashboard");

const LeadSourceDashboardQuery = {
  getDashboard: async (opts = {}) => {
    let query = {
      organization: new mongoose.Types.ObjectId(opts.organization),
      year: parseInt(opts.year),
      month: opts.month,
    };

    let leadsSource = 0;

    const LeadsSourceCount = await LeadSourceDashboard.aggregate([
      {
        $match: query,
      },
      {
        $group: {
          _id: null,
          leadsSource: {
            $sum: "$totalLeads",
          },
        },
      },
      {
        $limit: 1,
      },
    ]);

    if (LeadsSourceCount.length > 0 && LeadsSourceCount[0].leadsSource > -1) {
      leadsSource = LeadsSourceCount[0].leadsSource;
    }

    const sources = await LeadSourceDashboard.aggregate([
      {
        $match: query,
      },
      {
        $group: {
          _id: {
            source: "$source",
            year: "$year",
            organization: "$organization",
          },
          totalLeads: {
            $sum: "$totalLeads",
          },
        },
      },
      {
        $project: {
          _id: 0,
          source: "$_id.source",
          totalLeads: 1,
          percentage: {
            $multiply: [
              {
                $divide: ["$totalLeads", leadsSource],
              },
              100,
            ],
          },
        },
      },
    ]);

    return {
      leadsSource,
      sources,
    };
  },
  create: async (params = {}) => {
    return await LeadSourceDashboard.create(params);
  },
  deleteMany: async (params = {}) => {
    return await LeadSourceDashboard.deleteMany(params);
  },
  searchReport: async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";
    search = new RegExp(search, "i");

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
      sort: opts.sortBy || "-owner",
      select: "-organization -year -quarter -__v -id -_id",
      lean: true,
    };

    let query = {
      organization: new mongoose.Types.ObjectId(opts.organization),
      year: parseInt(opts.year),
      month: opts.month,
    };

    if (opts.owner) {
      query["leads.owner._id"] = new mongoose.Types.ObjectId(opts.owner);
    }

    const agg = [
      {
        $match: query,
      },
      {
        $unwind: {
          path: "$leads",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $match: {
          $and: [
            query,
            {
              $or: [
                {
                  "leads.name": search,
                },
                {
                  "leads.companyName": search,
                },
                {
                  "leads.owner.name": search,
                },
                {
                  "leads.title": search,
                },
              ],
            },
          ],
        },
      },
      { $sort: { "leads.name": 1 } },
      {
        $group: {
          _id: {
            source: "$source",
            year: "$year",
            organization: "$organization",
          },
          totalLeads: {
            $sum: 1,
          },
          leads: {
            $push: {
              _id: "$leads._id",
              name: "$leads.name",
              title: "$leads.title",
              companyName: "$leads.companyName",
              phone: "$leads.phone",
              email: "$leads.email",
              owner: "$leads.owner",
              status: "$leads.status",
            },
          },
        },
      },
      { $sort: { "_id.source.name": 1 } },
      {
        $project: {
          _id: 0,
          source: "$_id.source",
          totalLeads: 1,
          leads: 1,
        },
      },
    ];

    const aggregate = LeadSourceDashboard.aggregate(agg);

    const reports = await LeadSourceDashboard.aggregatePaginate(
      aggregate,
      paginateOptions
    );

    return reports;
  },
  exportReport: async (opts = {}) => {
    let query = {
      organization: new mongoose.Types.ObjectId(opts.organization),
      year: parseInt(opts.year),
      month: opts.month,
    };

    const agg = [
      {
        $match: query,
      },
      {
        $unwind: {
          path: "$leads",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          source: "$source.name",
          name: "$leads.name",
          title: "$leads.title",
          companyName: "$leads.companyName",
          phone: "$leads.phone",
          email: "$leads.email",
          leadStatus: "$leads.status.name",
          leadOwner: "$leads.owner.name",
        },
      },
      {
        $sort: {
          source: 1,
          name: 1,
        },
      },
    ];

    return LeadSourceDashboard.aggregate(agg);
  },
};

module.exports = LeadSourceDashboardQuery;
