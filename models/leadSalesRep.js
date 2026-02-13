const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");

const LeadSalesRepSchema = new Schema(
  {
    organization: Schema.Types.ObjectId,
    year: { type: Number },
    month: { type: Number },
    owner: {
      _id: { type: Schema.Types.ObjectId },
      name: { type: String },
    },
    totalLeads: { type: Number, default: 0 },
    statuses: [
      {
        totalLeads: { type: Number, default: 0 },
        status: {
          _id: { type: Schema.Types.ObjectId },
          name: { type: String },
        },
        leads: [
          {
            _id: { type: Schema.Types.ObjectId },
            name: { type: String },
            title: { type: String },
            phone: { type: String },
            email: { type: String },
            companyName: { type: String },
            status: {
              _id: { type: Schema.Types.ObjectId },
              name: { type: String },
            },
          },
        ],
      },
    ],
  },
  {
    collection: "lead_sales_rep",
  }
);

LeadSalesRepSchema.plugin(idValidator);
LeadSalesRepSchema.plugin(aggregatePaginate);
LeadSalesRepSchema.plugin(mongoosePaginate);

mongoose.model("LeadSalesRep", LeadSalesRepSchema);

const LeadSalesRep = mongoose.model("LeadSalesRep");

const LeadSalesRepQuery = {
  getDashboard: async (opts = {}) => {
    let query = {
      organization: new mongoose.Types.ObjectId(opts.organization),
      year: parseInt(opts.year),
      month: opts.month,
    };

    const param = [
      {
        $unwind: {
          path: "$statuses",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $match: query,
      },
      {
        $group: {
          _id: {
            status: "$statuses.status",
            year: "$year",
            owner: "$owner",
          },
          totalLeads: {
            $first: "$statuses.totalLeads",
          },
          organization: {
            $first: "$organization",
          },
          year: {
            $first: "$year",
          },
        },
      },
      {
        $group: {
          _id: "$_id.owner._id",
          statuses: {
            $push: {
              status: "$_id.status",
              totalLeads: "$totalLeads",
            },
          },
          totalLeads: {
            $sum: "$totalLeads",
          },
          owner: {
            $first: "$_id.owner",
          },
        },
      },
      {
        $sort: {
          totalLeads: -1,
        },
      },
      {
        $limit: 10,
      },
    ];

    return await LeadSalesRep.aggregate(param);
  },
  create: async (params = {}) => {
    return await LeadSalesRep.create(params);
  },
  deleteMany: async (params = {}) => {
    return await LeadSalesRep.deleteMany(params);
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

    const agg = [
      {
        $unwind: {
          path: "$statuses",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $unwind: {
          path: "$statuses.leads",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $match: {
          $and: [
            query,
            {
              $or: [
                { "statuses.status.name": search },
                { "statuses.leads.name": search },
              ],
            },
          ],
        },
      },
      {
        $group: {
          _id: {
            status: "$statuses.status",
            year: "$year",
            owner: "$owner",
          },
          leads: {
            $push: "$statuses.leads",
          },
          totalLeads: {
            $sum: 1,
          },
          organization: {
            $first: "$organization",
          },
          year: {
            $first: "$year",
          },
        },
      },
      {
        $group: {
          _id: "$_id.owner._id",
          statuses: {
            $push: {
              status: "$_id.status",
              totalLeads: "$totalLeads",
              leads: "$leads",
            },
          },
          totalLeads: {
            $sum: "$totalLeads",
          },
          owner: {
            $first: "$_id.owner",
          },
          organization: {
            $first: "$organization",
          },
          year: {
            $first: "$year",
          },
        },
      },
    ];

    const aggregate = LeadSalesRep.aggregate(agg);

    const reports = await LeadSalesRep.aggregatePaginate(
      aggregate,
      paginateOptions
    );

    return reports;
  },
  export: async (opts = {}) => {
    let query = {
      organization: new mongoose.Types.ObjectId(opts.organization),
      year: parseInt(opts.year),
      month: opts.month,
    };

    const agg = [
      {
        $unwind: {
          path: "$statuses",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $unwind: {
          path: "$statuses.leads",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $match: query,
      },
      {
        $group: {
          _id: {
            status: "$statuses.status",
            year: "$year",
            owner: "$owner",
          },
          leads: {
            $push: "$statuses.leads",
          },
          totalLeads: {
            $sum: 1,
          },
          organization: {
            $first: "$organization",
          },
          year: {
            $first: "$year",
          },
        },
      },
      {
        $group: {
          _id: "$_id.owner._id",
          statuses: {
            $push: {
              status: "$_id.status",
              totalLeads: "$totalLeads",
              leads: "$leads",
            },
          },
          totalLeads: {
            $sum: "$totalLeads",
          },
          owner: {
            $first: "$_id.owner",
          },
          organization: {
            $first: "$organization",
          },
          year: {
            $first: "$year",
          },
        },
      },
      {
        $unwind: {
          path: "$statuses",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $unwind: {
          path: "$statuses.leads",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 0,
          Owner: "$owner.name",
          TotalLeads: "$totalLeads",
          Status: "$statuses.status.name",
          LeadName: "$statuses.leads.name",
          Title: "$statuses.leads.title",
          Phone: "$statuses.leads.phone",
          Email: "$statuses.leads.email",
          CompanyName: "$statuses.leads.companyName",
        },
      },
    ];

    return LeadSalesRep.aggregate(agg);
  },
};

module.exports = LeadSalesRepQuery;
