const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const mongoosePaginate = require("mongoose-paginate-v2");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { generateDateQuery } = require("../helpers/generateDateQuery");

const aggregation = require("../aggregates/index");

const {
  changeDashboardData,
  changeReportData,
} = require("../helpers/changeDataSalesPipeline");

const opportunitySchema = new Schema(
  {
    account: {
      type: Schema.Types.ObjectId,
      ref: "Account",
      required: true,
    },
    quote: {
      type: Schema.Types.ObjectId,
      ref: "Quote",
    },
    name: {
      type: String,
      required: true,
      index: {
        collation: { locale: "en", strength: 2 },
      },
    },
    type: {
      type: Schema.Types.ObjectId,
      ref: "OpportunityType",
    },
    stage: {
      type: Schema.Types.ObjectId,
      ref: "OpportunityStage",
    },
    estimatedRevenue: {
      type: Number,
      default: 0,
    },
    actualRevenue: {
      type: Number,
      default: 0,
    },
    source: {
      type: Schema.Types.ObjectId,
      ref: "LeadSource",
    },
    description: String,
    owner: {
      type: Schema.Types.ObjectId,
    },
    estimationDate: {
      type: Date,
      required: true,
    },
    probability: {
      type: Number,
      default: 0,
    },
    closingDate: Date,
    closeStatus: {
      type: String,
      enum: ["won", "lost"],
    },
    isDeleted: {
      type: Boolean,
      required: true,
      default: false,
    },
    createdDate: Date,
    createdBy: {
      type: Schema.Types.ObjectId,
    },
    organization: {
      type: Schema.Types.ObjectId,
    },
    updatedDate: Date,
    updatedBy: {
      type: Schema.Types.ObjectId,
    },
    areas: [
      {
        type: Schema.Types.ObjectId,
        ref: "Area",
      },
    ],
    sectors: [
      {
        type: Schema.Types.ObjectId,
        ref: "Sector",
      },
    ],
    files: [
      {
        title: { type: String },
        uploadedDate: Date,
        size: { type: String },
        isDeleted: {
          type: Boolean,
          required: true,
          default: false,
        },
      },
    ],
  },
  { timestamps: { updatedAt: "updatedDate", createdAt: "createdDate" } }
);

opportunitySchema.index({
  organization: 1,
  stage: 1,
  owner: 1,
  name: 1,
});
opportunitySchema.plugin(idValidator);
opportunitySchema.plugin(aggregatePaginate);
opportunitySchema.plugin(mongoosePaginate);

mongoose.model("Opportunity", opportunitySchema);

const Opportunity = mongoose.model("Opportunity");

const OpportunityQuery = {
  search: async (opts = {}) => {
    try {
      let search = typeof opts.search === "string" ? opts.search : "";
      search = new RegExp(search, "i");
      let query = {
        isDeleted: false,
      };

      if (opts.stage) {
        query["stage._id"] = new mongoose.Types.ObjectId(opts.stage);
      }

      if (opts.closeStatus) {
        query.closeStatus = opts.closeStatus;
      }

      if (opts.organization) {
        query.organization = new mongoose.Types.ObjectId(opts.organization);
      }

      if (opts.closeYear || opts.closeQuarter) {
        let dateQuery = generateDateQuery(opts.closeYear, opts.closeQuarter);

        query.closingDate = dateQuery;
      }

      if (opts.areas) {
        query.areas = { $in: opts.areas };
      }

      if (opts.owner) {
        query.owner = new mongoose.Types.ObjectId(opts.owner);
      }

      if (opts.ownData) {
        if (!opts.areas) {
          query.owner = opts.ownData;
        }
      }

      let sortField = {
        name: "lowername",
        "-name": "-lowername",
        stage: "stage.name",
        "-stage": "-stage.name",
        type: "type.name",
        "-type": "-type.name",
        account: "account.name",
        "-account": "-account.name",
        actualRevenue: "actualRevenue",
        "-actualRevenue": "-actualRevenue",
      };

      let sort = sortField[opts.sortBy];

      let paginateOptions = {
        page: opts.page ? opts.page : 1,
        limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
        sort: sort || "-createdDate",
        collation: { locale: "en" },
      };

      const aggregate = Opportunity.aggregate([
        {
          $lookup: {
            from: "opportunity_stages",
            localField: "stage",
            foreignField: "_id",
            as: "stage",
          },
        },
        {
          $lookup: {
            from: "opportunity_types",
            localField: "type",
            foreignField: "_id",
            as: "type",
          },
        },
        {
          $lookup: {
            from: "accounts",
            localField: "account",
            foreignField: "_id",
            as: "account",
          },
        },
        { $unwind: "$stage" },
        { $unwind: { path: "$type", preserveNullAndEmptyArrays: true } },
        { $unwind: "$account" },
        {
          $match: {
            $and: [
              query,
              {
                $or: [
                  { name: search },
                  { "account.name": search },
                  { "stage.name": search },
                  { "type.name": search },
                ],
              },
            ],
          },
        },
        {
          $project: {
            _id: 1,
            actualRevenue: 1,
            estimatedRevenue: 1,
            closingStatus: 1,
            closingDate: 1,
            probability: 1,
            name: 1,
            lowername: { $toLower: "$name" },
            estimationDate: 1,
            createdDate: 1,
            owner: 1,
            stage: { name: 1, _id: 1 },
            type: { _id: 1, name: 1 },
            account: { _id: 1, name: 1 },
          },
        },
      ]);

      const opportunities = await Opportunity.aggregatePaginate(
        aggregate,
        paginateOptions
      );

      return opportunities;
    } catch (error) {
      console.log(error);
      return;
    }
  },
  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false,
    };

    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }

    if (opts.account) {
      query.account = opts.account;
    }

    if (opts.opportunityId) {
      query._id = opts.opportunityId;
    }

    if (opts._id) {
      query._id = opts._id;
    }

    if (opts.closeStatus) {
      query.closeStatus = opts.closeStatus;
    }

    if (opts.stage) {
      query.stage = opts.stage;
    }

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    if (opts.areas) {
      query.areas = { $in: opts.areas };
    }

    if (opts.ownData) {
      if (!opts.areas) {
        query.owner = opts.ownData;
      }
    }

    return await Opportunity.find(query)
      .populate([
        { path: "account", select: "_id name" },
        { path: "type", select: "_id name" },
        { path: "stage", select: "_id name" },
      ])
      .select(
        "account name stage estimationDate actualRevenue estimatedRevenue owner closingDate areas sectors closeStatus"
      )
      .lean();
  },
  findOne: async (params = {}) => {
    params.isDeleted = false;

    const opportunity = await Opportunity.findOne(params)
      .populate([
        { path: "account", select: "_id name" },
        { path: "quote", select: "_id number" },
        { path: "type", select: "_id name" },
        { path: "stage", select: "_id name" },
        { path: "source", select: "_id name" },
      ])
      .select("-__v -isDeleted -createdBy -updatedBy -updatedDate")
      .lean();

    if (!opportunity) {
      return;
    }

    return opportunity;
  },
  create: async (params = {}) => {
    return await Opportunity.create(params);
  },
  update: async (id, params = {}) => {
    let opportunity = await Opportunity.findById(id);
    if (!opportunity) {
      return;
    }
    let updatedOpportunity;
    opportunity.set(params);
    updatedOpportunity = await opportunity.save();

    return updatedOpportunity;
  },

  unsetQuote: async (id) => {
    let opportunity = await Opportunity.findById(id);
    if (!opportunity) {
      return;
    }
    let updatedOpportunity = await Opportunity.updateOne(
      { _id: id },
      { $unset: { quote: 1 } }
    );
    return updatedOpportunity;
  },
  updateMany: async (filter = {}, params = {}) => {
    const opportunities = await Opportunity.find(filter);

    if (!opportunities.length) {
      return;
    }

    const updatedOpportunities = await Opportunity.updateMany(filter, params);
    return updatedOpportunities;
  },

  findOneAndSort: async (params = {}, sortBy = "-createdDate") => {
    const opportunity = await Opportunity.findOne({
      ...params,
      isDeleted: false,
    }).sort(sortBy);

    if (!opportunity) {
      return;
    }

    return opportunity;
  },

  countDocuments: async (filter = {}) => {
    let numberOfDocuments = await Opportunity.countDocuments({
      ...filter,
      isDeleted: false,
    });
    return numberOfDocuments;
  },

  getClosedYears: async (opts = {}) => {
    let query = {
      closingDate: { $exists: true, $ne: null },
    };

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    const data = await Opportunity.aggregate([
      {
        $match: query,
      },
      {
        $group: {
          _id: null,
          years: {
            $addToSet: {
              $year: "$closingDate",
            },
          },
        },
      },
      {
        $sort: {
          "-years": 1,
        },
      },
    ]);

    if (data.length > 0) {
      return data[0].years;
    }

    return null;
  },

  syncDashboardClosedWonYearly: async (opts = {}) => {
    let queryWon = {
      stage: new mongoose.Types.ObjectId("60581ef11abb4503f0ea3965"),
      isDeleted: false,
      closeStatus: "won",
    };

    let queryClosed = {
      stage: new mongoose.Types.ObjectId("60581ef11abb4503f0ea3965"),
      isDeleted: false,
    };

    if (opts.organization) {
      queryWon.organization = new mongoose.Types.ObjectId(opts.organization);
      queryClosed.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    const data = await Opportunity.aggregate([
      {
        $facet: {
          RevenueClose: [
            { $match: queryClosed },
            {
              $group: {
                _id: {
                  year: { $year: "$closingDate" },
                  organization: "$organization",
                },
                totalRevenueClosed: { $sum: "$actualRevenue" },
                totalOpportunityClosed: { $sum: 1 },
              },
            },
            {
              $project: {
                _id: 0,
                year: "$_id.year",
                organization: "$_id.organization",
                totalRevenueClosed: 1,
                totalOpportunityClosed: 1,
              },
            },
          ],
          RevenueWon: [
            { $match: queryWon },
            {
              $group: {
                _id: {
                  year: { $year: "$closingDate" },
                  organization: "$organization",
                },
                totalRevenueWon: { $sum: "$actualRevenue" },
                totalOpportunityWon: { $sum: 1 },
              },
            },
            {
              $project: {
                _id: 0,
                year: "$_id.year",
                organization: "$_id.organization",
                totalRevenueWon: 1,
                totalOpportunityWon: 1,
              },
            },
          ],
        },
      },
      {
        $project: {
          revenue: {
            $setUnion: ["$RevenueClose", "$RevenueWon"],
          },
        },
      },
      { $unwind: "$revenue" },
      { $replaceRoot: { newRoot: "$revenue" } },
      {
        $group: {
          _id: {
            year: "$year",
            organization: "$organization",
          },
          totalRevenueClosed: { $sum: "$totalRevenueClosed" },
          totalOpportunityClosed: { $sum: "$totalOpportunityClosed" },
          totalRevenueWon: { $sum: "$totalRevenueWon" },
          totalOpportunityWon: { $sum: "$totalOpportunityWon" },
        },
      },
      {
        $project: {
          _id: 0,
          year: "$_id.year",
          organization: "$_id.organization",
          totalRevenueWon: 1,
          totalOpportunityWon: 1,
          totalRevenueClosed: 1,
          totalOpportunityClosed: 1,
          percentageRevenueWon: {
            $multiply: [
              {
                $cond: [
                  {
                    $eq: ["$totalRevenueClosed", 0],
                  },
                  0,
                  {
                    $divide: ["$totalRevenueWon", "$totalRevenueClosed"],
                  },
                ],
              },
              100,
            ],
          },
        },
      },
    ]);

    return data;
  },

  syncDashboardClosedWonQuarterly: async (opts = {}) => {
    let queryWon = {
      stage: new mongoose.Types.ObjectId("60581ef11abb4503f0ea3965"),
      isDeleted: false,
      closeStatus: "won",
    };

    let queryClosed = {
      stage: new mongoose.Types.ObjectId("60581ef11abb4503f0ea3965"),
      isDeleted: false,
    };

    if (opts.organization) {
      queryWon.organization = new mongoose.Types.ObjectId(opts.organization);
      queryClosed.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    const data = await Opportunity.aggregate([
      {
        $facet: {
          RevenueClose: [
            { $match: queryClosed },
            {
              $group: {
                _id: {
                  year: { $year: "$closingDate" },
                  organization: "$organization",
                  quarter: {
                    $cond: [
                      { $lte: [{ $month: "$closingDate" }, 3] },
                      "first",
                      {
                        $cond: [
                          { $lte: [{ $month: "$closingDate" }, 6] },
                          "second",
                          {
                            $cond: [
                              { $lte: [{ $month: "$closingDate" }, 9] },
                              "third",
                              "fourth",
                            ],
                          },
                        ],
                      },
                    ],
                  },
                },
                totalRevenueClosed: { $sum: "$actualRevenue" },
                totalOpportunityClosed: { $sum: 1 },
              },
            },
            {
              $project: {
                _id: 0,
                year: "$_id.year",
                organization: "$_id.organization",
                quarter: "$_id.quarter",
                totalRevenueClosed: 1,
                totalOpportunityClosed: 1,
              },
            },
          ],
          RevenueWon: [
            { $match: queryWon },
            {
              $group: {
                _id: {
                  year: { $year: "$closingDate" },
                  organization: "$organization",
                  quarter: {
                    $cond: [
                      { $lte: [{ $month: "$closingDate" }, 3] },
                      "first",
                      {
                        $cond: [
                          { $lte: [{ $month: "$closingDate" }, 6] },
                          "second",
                          {
                            $cond: [
                              { $lte: [{ $month: "$closingDate" }, 9] },
                              "third",
                              "fourth",
                            ],
                          },
                        ],
                      },
                    ],
                  },
                },
                totalRevenueWon: { $sum: "$actualRevenue" },
                totalOpportunityWon: { $sum: 1 },
              },
            },
            {
              $project: {
                _id: 0,
                year: "$_id.year",
                organization: "$_id.organization",
                quarter: "$_id.quarter",
                totalRevenueWon: 1,
                totalOpportunityWon: 1,
              },
            },
          ],
        },
      },
      {
        $project: {
          revenue: {
            $setUnion: ["$RevenueClose", "$RevenueWon"],
          },
        },
      },
      { $unwind: "$revenue" },
      { $replaceRoot: { newRoot: "$revenue" } },
      {
        $group: {
          _id: {
            year: "$year",
            organization: "$organization",
            quarter: "$quarter",
          },
          totalRevenueClosed: { $sum: "$totalRevenueClosed" },
          totalOpportunityClosed: { $sum: "$totalOpportunityClosed" },
          totalRevenueWon: { $sum: "$totalRevenueWon" },
          totalOpportunityWon: { $sum: "$totalOpportunityWon" },
        },
      },
      {
        $project: {
          _id: 0,
          year: "$_id.year",
          quarter: "$_id.quarter",
          organization: "$_id.organization",
          totalRevenueWon: 1,
          totalOpportunityWon: 1,
          totalRevenueClosed: 1,
          totalOpportunityClosed: 1,
          percentageRevenueWon: {
            $multiply: [
              {
                $cond: [
                  {
                    $eq: ["$totalRevenueClosed", 0],
                  },
                  0,
                  {
                    $divide: ["$totalRevenueWon", "$totalRevenueClosed"],
                  },
                ],
              },
              100,
            ],
          },
        },
      },
    ]);

    return data;
  },

  syncReportSalesLeaderboard: async (opts = {}) => {
    let query = {
      stage: new mongoose.Types.ObjectId("60581ef11abb4503f0ea3965"),
      isDeleted: false,
      closeStatus: "won",
    };

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    const data = await Opportunity.aggregate([
      {
        $match: query,
      },
      {
        $lookup: {
          from: "opportunity_types",
          localField: "type",
          foreignField: "_id",
          as: "lookup_type",
        },
      },
      {
        $unwind: {
          path: "$lookup_type",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "accounts",
          localField: "account",
          foreignField: "_id",
          as: "lookup_account",
        },
      },
      {
        $unwind: {
          path: "$lookup_account",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          account: { _id: "$lookup_account._id", name: "$lookup_account.name" },
          type: { _id: "$lookup_type._id", name: "$lookup_type.name" },
          closingDate: 1,
          actualRevenue: { $ifNull: ["$actualRevenue", 0] },
          owner: 1,
          organization: 1,
        },
      },
      {
        $group: {
          _id: {
            owner: "$owner",
            organization: "$organization",
            type_id: { $ifNull: ["$type._id", null] },
            type_name: { $ifNull: ["$type.name", "unknown"] },
          },
          opportunities: {
            $push: {
              _id: "$_id",
              name: "$name",
              account: "$account",
              closingDate: "$closingDate",
              actualRevenue: "$actualRevenue",
            },
          },
          totalOpportunity: { $sum: 1 },
          totalRevenue: { $sum: "$actualRevenue" },
        },
      },
      {
        $group: {
          _id: {
            owner: "$_id.owner",
            organization: "$_id.organization",
          },
          types: {
            $push: {
              _id: "$_id.type_id",
              name: "$_id.type_name",
              opportunities: "$opportunities",
              totalOpportunity: "$totalOpportunity",
              totalRevenue: "$totalRevenue",
            },
          },
          totalOpportunity: { $sum: "$totalOpportunity" },
          totalRevenue: { $sum: "$totalRevenue" },
        },
      },
      {
        $project: {
          _id: 0,
          owner: "$_id.owner",
          organization: "$_id.organization",
          types: 1,
          totalOpportunity: 1,
          totalRevenue: 1,
        },
      },
    ]);

    return data;
  },

  syncReportSalesLeaderboardYearly: async (opts = {}) => {
    let query = {
      stage: new mongoose.Types.ObjectId("60581ef11abb4503f0ea3965"),
      isDeleted: false,
      closeStatus: "won",
    };

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    const data = await Opportunity.aggregate([
      {
        $match: query,
      },
      {
        $lookup: {
          from: "opportunity_types",
          localField: "type",
          foreignField: "_id",
          as: "lookup_type",
        },
      },
      {
        $unwind: {
          path: "$lookup_type",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "accounts",
          localField: "account",
          foreignField: "_id",
          as: "lookup_account",
        },
      },
      {
        $unwind: {
          path: "$lookup_account",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          account: { _id: "$lookup_account._id", name: "$lookup_account.name" },
          type: { _id: "$lookup_type._id", name: "$lookup_type.name" },
          closingDate: 1,
          actualRevenue: { $ifNull: ["$actualRevenue", 0] },
          owner: 1,
          organization: 1,
        },
      },
      {
        $group: {
          _id: {
            owner: "$owner",
            organization: "$organization",
            type_id: { $ifNull: ["$type._id", null] },
            type_name: { $ifNull: ["$type.name", "unknown"] },
            year: {
              $year: "$closingDate",
            },
          },
          opportunities: {
            $push: {
              _id: "$_id",
              name: "$name",
              account: "$account",
              closingDate: "$closingDate",
              actualRevenue: "$actualRevenue",
            },
          },
          totalOpportunity: { $sum: 1 },
          totalRevenue: { $sum: "$actualRevenue" },
        },
      },
      {
        $group: {
          _id: {
            owner: "$_id.owner",
            organization: "$_id.organization",
            year: "$_id.year",
          },
          types: {
            $push: {
              _id: "$_id.type_id",
              name: "$_id.type_name",
              opportunities: "$opportunities",
              totalOpportunity: "$totalOpportunity",
              totalRevenue: "$totalRevenue",
            },
          },
          totalOpportunity: { $sum: "$totalOpportunity" },
          totalRevenue: { $sum: "$totalRevenue" },
        },
      },
      {
        $project: {
          _id: 0,
          owner: "$_id.owner",
          organization: "$_id.organization",
          year: "$_id.year",
          types: 1,
          totalOpportunity: 1,
          totalRevenue: 1,
        },
      },
    ]);

    return data;
  },

  syncReportSalesLeaderboardQuarterly: async (opts = {}) => {
    let query = {
      stage: new mongoose.Types.ObjectId("60581ef11abb4503f0ea3965"),
      isDeleted: false,
      closeStatus: "won",
    };

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    const data = await Opportunity.aggregate([
      {
        $match: query,
      },
      {
        $lookup: {
          from: "opportunity_types",
          localField: "type",
          foreignField: "_id",
          as: "lookup_type",
        },
      },
      {
        $unwind: {
          path: "$lookup_type",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "accounts",
          localField: "account",
          foreignField: "_id",
          as: "lookup_account",
        },
      },
      {
        $unwind: {
          path: "$lookup_account",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          account: { _id: "$lookup_account._id", name: "$lookup_account.name" },
          type: { _id: "$lookup_type._id", name: "$lookup_type.name" },
          closingDate: 1,
          actualRevenue: { $ifNull: ["$actualRevenue", 0] },
          owner: 1,
          organization: 1,
        },
      },
      {
        $group: {
          _id: {
            owner: "$owner",
            organization: "$organization",
            type_id: { $ifNull: ["$type._id", null] },
            type_name: { $ifNull: ["$type.name", "unknown"] },
            year: {
              $year: "$closingDate",
            },
            quarter: {
              $cond: [
                {
                  $lte: [{ $month: "$closingDate" }, 3],
                },
                "first",
                {
                  $cond: [
                    { $lte: [{ $month: "$closingDate" }, 6] },
                    "second",
                    {
                      $cond: [
                        { $lte: [{ $month: "$closingDate" }, 9] },
                        "third",
                        "fourth",
                      ],
                    },
                  ],
                },
              ],
            },
          },
          opportunities: {
            $push: {
              _id: "$_id",
              name: "$name",
              account: "$account",
              closingDate: "$closingDate",
              actualRevenue: "$actualRevenue",
            },
          },
          totalOpportunity: { $sum: 1 },
          totalRevenue: { $sum: "$actualRevenue" },
        },
      },
      {
        $group: {
          _id: {
            owner: "$_id.owner",
            organization: "$_id.organization",
            year: "$_id.year",
            quarter: "$_id.quarter",
          },
          types: {
            $push: {
              _id: "$_id.type_id",
              name: "$_id.type_name",
              opportunities: "$opportunities",
              totalOpportunity: "$totalOpportunity",
              totalRevenue: "$totalRevenue",
            },
          },
          totalOpportunity: { $sum: "$totalOpportunity" },
          totalRevenue: { $sum: "$totalRevenue" },
        },
      },
      {
        $project: {
          _id: 0,
          owner: "$_id.owner",
          organization: "$_id.organization",
          year: "$_id.year",
          quarter: "$_id.quarter",
          types: 1,
          totalOpportunity: 1,
          totalRevenue: 1,
        },
      },
    ]);

    return data;
  },

  syncReportForecastRevenue: async (opts = {}) => {
    let query = {
      isDeleted: false,
      stage: {
        $ne: new mongoose.Types.ObjectId("60581ef11abb4503f0ea3965"), // id of opportunity  closed
      },
    };

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    const forecastRevenueReport = await Opportunity.aggregate([
      {
        $match: query,
      },
      {
        $lookup: {
          from: "opportunity_stages",
          localField: "stage",
          foreignField: "_id",
          as: "stage",
        },
      },
      {
        $lookup: {
          from: "accounts",
          localField: "account",
          foreignField: "_id",
          as: "account",
        },
      },
      {
        $unwind: {
          path: "$stage",
        },
      },
      {
        $unwind: {
          path: "$account",
        },
      },
      {
        $project: {
          revenue: {
            $cond: [
              {
                $eq: ["$actualRevenue", 0],
              },
              "$estimatedRevenue",
              "$actualRevenue",
            ],
          },
          name: 1,
          account: {
            _id: 1,
            name: 1,
          },
          stage: {
            _id: 1,
            name: 1,
          },
          estimationDate: 1,
          owner: 1,
          organization: 1,
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m",
              date: "$estimationDate",
            },
          },
          totalRevenue: {
            $sum: "$revenue",
          },
          totalOpportunity: {
            $sum: 1,
          },
          organization: {
            $first: "$organization",
          },
          opportunities: {
            $push: {
              _id: "$_id",
              name: "$name",
              account: "$account",
              stage: "$stage",
              owner: "$owner",
              revenue: "$revenue",
            },
          },
        },
      },
      {
        $project: {
          date: "$_id",
          _id: 0,
          totalRevenue: 1,
          totalOpportunity: 1,
          opportunities: 1,
          organization: 1,
        },
      },
    ]);

    return forecastRevenueReport;
  },

  syncDashboardSalesLeaderboardYearly: async (opts = {}) => {
    let query = {
      stage: new mongoose.Types.ObjectId("60581ef11abb4503f0ea3965"),
      isDeleted: false,
      closeStatus: "won",
    };

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    const data = await Opportunity.aggregate([
      {
        $match: query,
      },
      {
        $lookup: {
          from: "opportunity_types",
          localField: "type",
          foreignField: "_id",
          as: "lookup_type",
        },
      },
      {
        $unwind: {
          path: "$lookup_type",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          type: { _id: "$lookup_type._id", name: "$lookup_type.name" },
          closingDate: 1,
          actualRevenue: { $ifNull: ["$actualRevenue", 0] },
          owner: 1,
          organization: 1,
          closeStatus: 1,
        },
      },
      {
        $group: {
          _id: {
            owner: "$owner",
            organization: "$organization",
            type_id: { $ifNull: ["$type._id", null] },
            type_name: { $ifNull: ["$type.name", "unknown"] },
            year: {
              $year: "$closingDate",
            },
          },
          opportunityTypes: {
            $push: {
              _id: "$_id",
              actualRevenue: "$actualRevenue",
              name: "$name",
            },
          },
          totalOpportunityWon: { $sum: 1 },
          totalRevenueWon: { $sum: "$actualRevenue" },
        },
      },
      {
        $group: {
          _id: {
            owner: "$_id.owner",
            organization: "$_id.organization",
            year: "$_id.year",
          },
          opportunityTypes: {
            $push: {
              _id: "$_id.type_id",
              name: "$_id.type_name",
              totalOpportunityWon: {
                $sum: "$totalOpportunityWon",
              },
              totalRevenueWon: {
                $sum: "$totalRevenueWon",
              },
            },
          },
          totalOpportunityWon: {
            $sum: "$totalOpportunityWon",
          },
          totalRevenueWon: {
            $sum: "$totalRevenueWon",
          },
        },
      },
      {
        $project: {
          _id: 0,
          owner: "$_id.owner",
          organization: "$_id.organization",
          year: "$_id.year",
          opportunityTypes: 1,
          totalOpportunityWon: 1,
          totalRevenueWon: 1,
        },
      },
    ]);

    return data;
  },

  syncDashboardSalesLeaderboardQuarterly: async (opts = {}) => {
    let query = {
      stage: new mongoose.Types.ObjectId("60581ef11abb4503f0ea3965"),
      isDeleted: false,
      closeStatus: "won",
    };

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    const data = await Opportunity.aggregate([
      {
        $match: query,
      },
      {
        $lookup: {
          from: "opportunity_types",
          localField: "type",
          foreignField: "_id",
          as: "lookup_type",
        },
      },
      {
        $unwind: {
          path: "$lookup_type",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          type: { _id: "$lookup_type._id", name: "$lookup_type.name" },
          closingDate: 1,
          actualRevenue: { $ifNull: ["$actualRevenue", 0] },
          owner: 1,
          organization: 1,
          closeStatus: 1,
        },
      },
      {
        $group: {
          _id: {
            owner: "$owner",
            organization: "$organization",
            type_id: { $ifNull: ["$type._id", null] },
            type_name: { $ifNull: ["$type.name", "unknown"] },
            year: {
              $year: "$closingDate",
            },
            quarter: {
              $cond: [
                {
                  $lte: [{ $month: "$closingDate" }, 3],
                },
                "first",
                {
                  $cond: [
                    { $lte: [{ $month: "$closingDate" }, 6] },
                    "second",
                    {
                      $cond: [
                        { $lte: [{ $month: "$closingDate" }, 9] },
                        "third",
                        "fourth",
                      ],
                    },
                  ],
                },
              ],
            },
          },
          opportunityTypes: {
            $push: {
              _id: "$_id",
              actualRevenue: "$actualRevenue",
              name: "$name",
            },
          },
          totalOpportunityWon: { $sum: 1 },
          totalRevenueWon: { $sum: "$actualRevenue" },
        },
      },
      {
        $group: {
          _id: {
            owner: "$_id.owner",
            organization: "$_id.organization",
            year: "$_id.year",
            quarter: "$_id.quarter",
          },
          opportunityTypes: {
            $push: {
              _id: "$_id.type_id",
              name: "$_id.type_name",
              totalOpportunityWon: {
                $sum: "$totalOpportunityWon",
              },
              totalRevenueWon: {
                $sum: "$totalRevenueWon",
              },
            },
          },
          totalOpportunityWon: {
            $sum: "$totalOpportunityWon",
          },
          totalRevenueWon: {
            $sum: "$totalRevenueWon",
          },
        },
      },
      {
        $project: {
          _id: 0,
          owner: "$_id.owner",
          organization: "$_id.organization",
          year: "$_id.year",
          quarter: "$_id.quarter",
          opportunityTypes: 1,
          totalOpportunityWon: 1,
          totalRevenueWon: 1,
        },
      },
    ]);

    return data;
  },

  syncDashboardSalesPipeline: async (opts = {}) => {
    let query = {
      isDeleted: false,
      $expr: {
        $eq: [
          {
            $year: "$estimationDate",
          },
        ],
      },
    };

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    let params = aggregation["dashboardSalesPipeline"];

    const data = await Opportunity.aggregate(params);
    //let salesPipeline = changeDashboardData(data);

    return data;
  },

  syncDashboardForecastRevenue: async (opts = {}) => {
    const dt = new Date();
    let todayFullDate = dt.setMonth(dt.getMonth() + 1);
    todayFullDate = new Date(todayFullDate);

    let date = new Date();
    let lastThreeMonths = date.setMonth(date.getMonth() + 1 - 3);
    lastThreeMonths = new Date(lastThreeMonths);

    const allDate = [];

    if (todayFullDate.getMonth() + 1 == 2) {
      allDate.push(
        `${todayFullDate.getFullYear()}-${todayFullDate.getMonth() + 1}`
      );
      allDate.push(`${todayFullDate.getFullYear()}-1`);
      allDate.push(`${lastThreeMonths.getFullYear()}-12`);
    } else if (todayFullDate.getMonth() + 1 == 1) {
      allDate.push(
        `${todayFullDate.getFullYear()}-${todayFullDate.getMonth() + 1}`
      );
      allDate.push(`${lastThreeMonths.getFullYear()}-12`);
      allDate.push(`${lastThreeMonths.getFullYear()}-11`);
    } else {
      for (
        let i = todayFullDate.getMonth();
        i > lastThreeMonths.getMonth();
        i--
      ) {
        let month = ("0" + i).slice(-2);
        allDate.push(`${todayFullDate.getFullYear()}-${month}`);
      }
    }

    let query = {
      isDeleted: false,
      stage: {
        $ne: new mongoose.Types.ObjectId("60581ef11abb4503f0ea3965"), // id of opportunity  closed
      },
      $expr: {
        $and: [
          {
            $lt: [{ $month: "$estimationDate" }, { $month: todayFullDate }],
          },
          {
            $lt: [{ $year: "$estimationDate" }, { $year: todayFullDate }],
          },
          {
            $gt: ["$estimationDate", lastThreeMonths],
          },
        ],
      },
    };

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    let forecastRevenue = await Opportunity.aggregate([
      {
        $match: query,
      },
      {
        $project: {
          revenue: {
            $cond: [
              {
                $eq: ["$actualRevenue", 0],
              },
              "$estimatedRevenue",
              "$actualRevenue",
            ],
          },
          estimationDate: 1,
          organization: 1,
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m",
              date: "$estimationDate",
            },
          },
          totalRevenue: {
            $sum: "$revenue",
          },
          totalOpportunity: {
            $sum: 1,
          },
          organization: { $first: "$organization" },
        },
      },
      {
        $project: {
          date: "$_id",
          _id: 0,
          totalRevenue: 1,
          organization: "$organization",
          totalOpportunity: 1,
        },
      },
    ]);

    let dateDoesntExists = [];

    allDate.forEach((val, i, arr) => {
      let getIndex = forecastRevenue.findIndex((x) => x.date == val);

      if (getIndex == -1) {
        dateDoesntExists.push(val);
      }
    });

    if (dateDoesntExists.length > 0) {
      for (const x of dateDoesntExists) {
        forecastRevenue.push({
          totalRevenue: 0,
          totalOpportunity: 0,
          date: x,
          organization: new mongoose.Types.ObjectId(opts.organization),
        });
      }
    }

    return forecastRevenue;
  },

  syncReportSalesPipeline: async (opts = {}) => {
    let query = {
      isDeleted: false,
    };

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    let params = aggregation["reportSalesPipeline"];
    params.unshift({
      $match: query,
    });

    let data = await Opportunity.aggregate(params);

    let reportSalesPipeline = await changeReportData(data);
    return reportSalesPipeline;
  },

  syncReportSalesPipelineYearly: async (opts = {}) => {
    let query = {
      isDeleted: false,
    };

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    let params = aggregation["reportSalesPipelineYearly"];
    params.unshift({
      $match: query,
    });

    let data = await Opportunity.aggregate(params);

    let reportSalesPipeline = await changeReportData(data);
    return reportSalesPipeline;
  },

  syncReportSalesPipelineQuarterly: async (opts = {}) => {
    let query = {
      isDeleted: false,
    };

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    let params = aggregation["reportSalesPipelineQuarterly"];
    params.unshift({
      $match: query,
    });

    let data = await Opportunity.aggregate(params);

    let reportSalesPipeline = await changeReportData(data);
    return reportSalesPipeline;
  },

  syncDashboardSalesPipelineRepYearly: async (opts = {}) => {
    let query = {
      isDeleted: false,
    };

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    const data = await Opportunity.aggregate([
      {
        $match: query,
      },
      {
        $lookup: {
          from: "opportunity_stages",
          localField: "stage",
          foreignField: "_id",
          as: "lookup_stages",
        },
      },
      {
        $unwind: {
          path: "$lookup_stages",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          stage: {
            _id: "$lookup_stages._id",
            name: "$lookup_stages.name",
          },
          closingDate: {
            $ifNull: ["$closingDate", "$estimationDate"],
          },
          revenue: {
            $cond: [
              {
                $eq: ["$actualRevenue", 0],
              },
              "$estimatedRevenue",
              "$actualRevenue",
            ],
          },
          owner: 1,
          organization: 1,
          closeStatus: 1,
        },
      },
      {
        $group: {
          _id: {
            owner: "$owner",
            organization: "$organization",
            stage_id: {
              $ifNull: ["$stage._id", null],
            },
            stage_name: {
              $ifNull: ["$stage.name", "unknown"],
            },
            year: {
              $year: "$closingDate",
            },
          },
          stages: {
            $push: {
              _id: "$_id",
              revenue: "$revenue",
              name: "$name",
            },
          },
          totalOpportunity: {
            $sum: 1,
          },
          totalRevenue: {
            $sum: "$revenue",
          },
        },
      },
      {
        $group: {
          _id: {
            owner: "$_id.owner",
            organization: "$_id.organization",
            year: "$_id.year",
          },
          stages: {
            $push: {
              _id: "$_id.stage_id",
              name: "$_id.stage_name",
              totalOpportunity: {
                $sum: "$totalOpportunity",
              },
              totalRevenue: {
                $sum: "$totalRevenue",
              },
            },
          },
          totalOpportunity: {
            $sum: "$totalOpportunity",
          },
          totalRevenue: {
            $sum: "$totalRevenue",
          },
        },
      },
      {
        $project: {
          _id: 0,
          owner: "$_id.owner",
          organization: "$_id.organization",
          year: "$_id.year",
          stages: 1,
          totalOpportunity: 1,
          totalRevenue: 1,
        },
      },
    ]);

    return data;
  },

  sync: async (aggregationName, opts = {}) => {
    let query = {
      isDeleted: false,
    };

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    let params = aggregation[aggregationName];
    params.unshift({
      $match: query,
    });

    return await Opportunity.aggregate(params);
  },

  addFile: async (id, params = {}) => {
    let opportunity = await Opportunity.findById(id);
    if (!opportunity) {
      return;
    }

    opportunity.set(params);
    opportunity.files.push(params);
    const updatedOpportunity = await opportunity.save();
    return updatedOpportunity;
  },

  deleteFile: async (id, idFile, params = {}) => {
    let opportunity = await Opportunity.findById(id);
    if (!opportunity) {
      return;
    }

    const updatedOpportunity = await Opportunity.updateOne(
      { _id: id, "files._id": idFile },
      params
    );
    return updatedOpportunity;
  },

  getFileData: async (id, params = {}) => {
    let opportunity = await Opportunity.findById(id);
    if (!opportunity) {
      return;
    }
    const updatedOpportunity = await Opportunity.find({ _id: id }, params);
    return updatedOpportunity;
  },

  getAllFile: async (id, filter, opts = {}) => {
    let opportunity = await Opportunity.findById(id);
    if (!opportunity) {
      return;
    }

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
    };

    let date = new Date();

    const aggAll = [
      {
        $match: {
          _id: id,
        },
      },
      {
        $unwind: {
          path: "$files",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $match: {
          "files.isDeleted": false,
        },
      },
      {
        $project: {
          _id: 0,
          _id: "$files._id",
          title: "$files.title",
          size: "$files.size",
          uploadedDate: "$files.uploadedDate",
          isDeleted: "$files.isDeleted",
        },
      },
      { $sort: { uploadedDate: -1 } },
    ];

    const aggFilter = [
      {
        $match: {
          _id: id,
        },
      },
      {
        $unwind: {
          path: "$files",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $match: {
          "files.isDeleted": false,
          "files.uploadedDate": {
            $gte: date,
            $lt: new Date(),
          },
        },
      },
      {
        $project: {
          _id: 0,
          _id: "$files._id",
          title: "$files.title",
          size: "$files.size",
          uploadedDate: "$files.uploadedDate",
          isDeleted: "$files.isDeleted",
        },
      },
      { $sort: { uploadedDate: -1 } },
    ];

    if (filter === "All") agg = aggAll;
    else {
      if (filter === "Recently Uploaded") {
        date.setDate(date.getDate() - 1);
      } else if (filter === "Last 7 Days") {
        date.setDate(date.getDate() - 7);
      } else if (filter === "Last 2 Weeks") {
        date.setDate(date.getDate() - 14);
      } else if (filter === "This Month") {
        date.setMonth(date.getMonth() - 1);
      }
      agg = aggFilter;
    }

    const aggregate = Opportunity.aggregate(agg);

    const fileOpportunity = await Opportunity.aggregatePaginate(
      aggregate,
      paginateOptions
    );

    return fileOpportunity;
  },
};

module.exports = OpportunityQuery;
