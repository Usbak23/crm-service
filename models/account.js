const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const mongoosePaginate = require("mongoose-paginate-v2");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");

const accountSchema = new Schema(
  {
    type: {
      type: Schema.Types.ObjectId,
      ref: "AccountType",
    },
    name: {
      type: String,
      required: true,
      index: {
        collation: { locale: "en", strength: 2 },
      },
    },
    phone: String,
    annualRevenue: {
      type: Number,
      default: 0,
    },
    description: String,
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
    officeCountry: {
      type: Schema.Types.ObjectId,
      ref: "Country",
    },
    officeProvince: {
      type: Schema.Types.ObjectId,
      ref: "Province",
    },
    officeCity: {
      type: Schema.Types.ObjectId,
      ref: "City",
    },
    officePostalCode: String,
    officeStreet: String,
    factoryCountry: {
      type: Schema.Types.ObjectId,
      ref: "Country",
    },
    factoryProvince: {
      type: Schema.Types.ObjectId,
      ref: "Province",
    },
    factoryCity: {
      type: Schema.Types.ObjectId,
      ref: "City",
    },
    factoryPostalCode: String,
    factoryStreet: String,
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
    isSendEmail: {
      type: Boolean,
      default: false,
    },
    isTransferContact: {
      type: Boolean,
      default: false,
    },
    isTransferOpportunities: {
      type: Boolean,
      default: false,
    },
    lastOpportunityDate: Date,
    status: {
      type: String,
      enum: ["active", "soft-churn", "dormant", "hard-churn"],
      default: "active",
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
    customerSegments: {
      type: Schema.Types.ObjectId,
      ref: "CustomerSegments",
    },
  },
  { timestamps: { updatedAt: "updatedDate", createdAt: "createdDate" } }
);

accountSchema.index({
  organization: 1,
  type: 1,
  owner: 1,
  name: 1,
});
accountSchema.plugin(idValidator);
accountSchema.plugin(mongoosePaginate);
accountSchema.plugin(aggregatePaginate);

mongoose.model("Account", accountSchema);

const Account = mongoose.model("Account");

const AccountQuery = {
  search: async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
      sort: opts.sortBy || "-createdDate",
      lean: true,
      populate: ["type", "officeCity", "customerSegments"],
      collation: { locale: "en" },
    };

    let query = { isDeleted: false };

    if (opts.type) {
      query.type = opts.type;
    }

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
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

    const accounts = await Account.paginate(
      {
        $and: [
          query,
          {
            $or: [{ name: { $regex: search, $options: "i" } }],
          },
        ],
      },
      paginateOptions
    );
    return accounts;
  },

  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false,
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

    return await Account.find(query)
      .populate([
        { path: "officeCity", select: "_id name" },
        { path: "type", select: "_id name" },
        { path: "customerSegments", select: "_id name" },
      ])
      .select("name sectors area officeCity phone type createdBy")
      .lean();
  },

  findOne: async (params = {}) => {
    params.isDeleted = false;

    let account = await Account.findOne(params)
      .populate([
        { path: "type", select: "_id name" },
        { path: "industry", select: "_id name" },
        { path: "officeCountry", select: "_id name" },
        { path: "officeProvince", select: "_id name country" },
        { path: "officeCity", select: "_id name province" },
        { path: "factoryCountry", select: "_id name" },
        { path: "factoryProvince", select: "_id name country" },
        { path: "factoryCity", select: "_id name province" },
        { path: "customerSegments", select: "_id name" },
      ])
      .select("-__v -isDeleted")
      .lean();

    if (!account) {
      return;
    }

    return account;
  },

  create: async (params = {}, session) => {
    // if (session) {
    //     return await Account.create([params], { session })
    // }

    return await Account.create(params);
  },

  createMany: async (params = []) => {
    return await Account.insertMany(params)
  },

  update: async (id, params = {}) => {
    let account = await Account.findById(id);
    if (!account) {
      return;
    }

    account.set(params);
    let updatedAccount = await account.save();
    return updatedAccount;
  },

  updateMany: async (filter = {}, params = {}) => {
    let accounts = await Account.find(filter);
    if (!accounts.length) {
      return;
    }

    let updatedAccounts = await Account.updateMany(filter, params);
    let response = await Account.find(filter);
    return response;
  },

  countDocuments: async (filter = {}) => {
    let numberOfDocuments = await Account.countDocuments({
      ...filter,
      isDeleted: false,
    });
    return numberOfDocuments;
  },
};

module.exports = AccountQuery;
