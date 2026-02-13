const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const mongoosePaginate = require("mongoose-paginate-v2");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const aggregation = require("../aggregates/index");

require("mongoose-type-email");

const leadSchema = new Schema(
  {
    status: {
      type: Schema.Types.ObjectId,
      ref: "LeadStatus",
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    email: {
      type: mongoose.SchemaTypes.Email,
      allowBlank: true,
    },
    phone: {
      type: String,
    },
    title: {
      type: String,
    },
    rating: {
      type: Schema.Types.ObjectId,
      ref: "LeadRating",
    },
    source: {
      type: Schema.Types.ObjectId,
      ref: "LeadSource",
    },
    companyName: {
      type: String,
      required: true,
    },
    totalEmployees: {
      type: Number,
      default: 0,
    },
    industry: {
      type: Schema.Types.ObjectId,
      ref: "Industry",
    },
    owner: {
      type: Schema.Types.ObjectId,
    },
    country: {
      type: Schema.Types.ObjectId,
      ref: "Country",
    },
    province: {
      type: Schema.Types.ObjectId,
      ref: "Province",
    },
    city: {
      type: Schema.Types.ObjectId,
      ref: "City",
    },
    postalCode: String,
    street: String,
    convertedDate: Date,
    accountName: String,
    contactName: String,
    opportunityName: String,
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
  },
  { timestamps: { updatedAt: "updatedDate", createdAt: "createdDate" } }
);

leadSchema.index({
  organization: 1,
  status: 1,
  rating: 1,
  owner: 1,
  name: 1,
  companyName: 1,
  title: 1,
  email: 1,
  phone: 1,
});
leadSchema.plugin(idValidator);
leadSchema.plugin(mongoosePaginate);
leadSchema.plugin(aggregatePaginate);

mongoose.model("Lead", leadSchema);

const Lead = mongoose.model("Lead");

const convertedStatus = {
  _id: new mongoose.Types.ObjectId("60dc96f7be1df2d1c0f3e0ed"),
  name: "Converted",
};

const LeadQuery = {
  search: async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
      sort: opts.sortBy || "-createdDate",
      lean: true,
      populate: ["status", "rating"],
    };

    let query = {
      isDeleted: false,
      status: { $ne: convertedStatus._id },
    };

    if (opts.status) {
      query.status = opts.status;
    }

    if (opts.rating) {
      query.rating = opts.rating;
    }

    if (opts.owner) {
      query.owner = opts.owner;
    }

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    const roleFilter = {}
    if (opts.areas && opts.ownData) {
      query.$or = [
        { areas : { $in: opts.areas } },
        { owner: opts.ownData }
      ]
    } else {
      if (opts.areas) {
        query.areas = { $in: opts.areas }
      }
  
      if (opts.ownData) {
        if (!opts.areas) {
          query.owner = opts.ownData;
        }
      }
    }

    const leads = await Lead.paginate(
      {
        $and: [
          query,
          {
            $or: [
              { name: { $regex: search, $options: "i" } },
              { title: { $regex: search, $options: "i" } },
              { companyName: { $regex: search, $options: "i" } },
              { email: { $regex: search, $options: "i" } },
              { phone: { $regex: search, $options: "i" } },
            ],
          },
        ],
      },
      paginateOptions
    );
    return leads;
  },

  findOne: async (params = {}) => {
    params.isDeleted = false;
    params.status = { $ne: convertedStatus._id };

    let lead = await Lead.findOne(params)
      .populate([
        { path: "status", select: "_id name" },
        { path: "rating", select: "_id name" },
        { path: "industry", select: "_id name" },
        { path: "country", select: "_id name" },
        { path: "province", select: "_id name country" },
        { path: "city", select: "_id name province" },
        { path: "source", select: "_id name" },
      ])
      .select("-__v -isDeleted")
      .lean();

    if (!lead) {
      return;
    }

    return lead;
  },

  create: async (params = {}) => {
    const lead = new Lead(params);
    const newLead = await lead.save();

    return newLead;
  },

  createMany: async (params = []) => {
    const result = await Lead.insertMany(params)
    return result
  },

  update: async (id, params = {}) => {
    let lead = await Lead.findById(id);
    if (!lead) {
      return;
    }

    lead.set(params);
    let updatedLead = await lead.save();
    return updatedLead;
  },

  updateMany: async (filter = {}, params = {}) => {
    let leads = await Lead.find(filter);
    if (!leads.length) {
      return;
    }

    let updatedLeads = await Lead.updateMany(filter, params);
    let response = await Lead.find(filter);
    return response;
  },

  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false,
      status: { $ne: convertedStatus._id },
    };

    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }

    if (opts._id) {
      query._id = opts._id;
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

    return await Lead.find(query)
      .select("name companyName areas sectors")
      .lean();
  },

  countDocuments: async (filter = {}) => {
    let numberOfDocuments = await Lead.countDocuments({
      ...filter,
      isDeleted: false,
      status: { $ne: convertedStatus._id },
    });
    return numberOfDocuments;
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

    return await Lead.aggregate(params);
  },
};

module.exports = LeadQuery;
