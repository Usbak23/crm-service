const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");

const leadPipelineSchema = new Schema(
  {
    organization: Schema.Types.ObjectId,
    year: { type: Number },
    month: { type: Number },
    status: {
      _id: { type: Schema.Types.ObjectId },
      name: { type: String },
      order: { type: Number },
    },
    totalLeads: { type: Number, default: 0 },
    leads: [
      {
        _id: { type: Schema.Types.ObjectId },
        name: { type: String },
        title: { type: String },
        companyName: { type: String },
        phone: { type: String },
        email: { type: String },
        owner: {
          _id: { type: Schema.Types.ObjectId },
          name: { type: String },
        },
      },
    ],
  },
  {
    collection: "lead_pipeline",
  }
);

leadPipelineSchema.plugin(idValidator);
leadPipelineSchema.plugin(aggregatePaginate);
leadPipelineSchema.plugin(mongoosePaginate);

mongoose.model("leadPipeline", leadPipelineSchema);

const leadPipeline = mongoose.model("leadPipeline");

const leadPipelineQuery = {
  getDashboard: async (opts = {}) => {
    let query = {
      organization: new mongoose.Types.ObjectId(opts.organization),
      year: parseInt(opts.year),
      month: opts.month,
    };

    return await leadPipeline.aggregate([
      {
        $match: query,
      },
      {
        $group: {
          _id: {
            status: "$status",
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
          status: "$_id.status",
          totalLeads: 1,
        },
      },
    ]);
  },
  create: async (params = {}) => {
    return await leadPipeline.create(params);
  },
  deleteMany: async (params = {}) => {
    return await leadPipeline.deleteMany(params);
  },
  search: async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";
    search = new RegExp(search, "i");

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
      sort: opts.sortBy || "status.order",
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
              ],
            },
          ],
          "status.name": { $nin: ["Unqualified"] },
        },
      },
      {
        $group: {
          _id: {
            status: "$status",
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
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          status: "$_id.status",
          totalLeads: 1,
          leads: 1,
        },
      },
    ];

    const aggregate = leadPipeline.aggregate(agg);

    const reports = await leadPipeline.aggregatePaginate(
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
          "status.name": { $nin: ["Unqualified"] },
        },
      },
      {
        $project: {
          status: "$status.name",
          name: "$leads.name",
          title: "$leads.title",
          companyName: "$leads.companyName",
          phone: "$leads.phone",
          email: "$leads.email",
          leadOwner: "$leads.owner.name",
        },
      },
      { $sort: { "status.order": 1 } },
    ];

    return leadPipeline.aggregate(agg);
  },
};

module.exports = leadPipelineQuery;
