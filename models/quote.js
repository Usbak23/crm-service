const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const mongoosePaginate = require("mongoose-paginate-v2");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");

const quoteSchema = new Schema(
  {
    number: {
      type: String,
      required: true,
    },
    opportunity: {
      type: Schema.Types.ObjectId,
      ref: "Opportunity",
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    status: {
      type: Schema.Types.ObjectId,
      ref: "QuoteStatus",
      required: true,
    },
    description: {
      type: String,
    },
    expirationDate: {
      type: Date,
    },
    contact: {
      type: Schema.Types.ObjectId,
      ref: "Contact",
      required: true,
    },
    email: {
      type: mongoose.SchemaTypes.Email,
      allowBlank: true,
    },
    phone: {
      type: String,
    },
    tax: {
      type: Number,
      default: 0,
    },
    discount: {
      type: Number,
      default: 0,
    },
    discountPercentage: {
      type: Number,
      default: 0,
    },
    totalPrice: {
      type: Number,
      default: 0,
    },
    grandTotal: {
      type: Number,
      default: 0,
    },
    owner: {
      type: Schema.Types.ObjectId,
    },
    phonePIC: {
      type: String,
    },
    approvedBy: {
      type: String,
    },
    phoneApprover: {
      type: String,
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
    organization: {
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
    pdfFile: { type: String },
    createdDate: Date,
    createdBy: {
      type: Schema.Types.ObjectId,
    },
    updatedDate: Date,
    updatedBy: {
      type: Schema.Types.ObjectId,
    },
    additionalInfo:[],
  },
  { timestamps: { updatedAt: "updatedDate", createdAt: "createdDate" } }
);

quoteSchema.index({
  organization: 1,
  owner: 1,
  status: 1,
  name: 1,
  number: 1,
});
quoteSchema.plugin(idValidator);
quoteSchema.plugin(mongoosePaginate);
quoteSchema.plugin(aggregatePaginate);

mongoose.model("Quote", quoteSchema);

const Quote = mongoose.model("Quote");

const QuoteQuery = {
  search: async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
      sort: opts.sortBy || "-createdDate",
      lean: true,
      populate: ["opportunity", "status"],
      collation: { locale: "en" },
    };

    let query = { isDeleted: false };

    if (opts.status) {
      query["status._id"] = new mongoose.Types.ObjectId(opts.status);
    }

    if (opts.owner) {
      query.owner = new mongoose.Types.ObjectId(opts.owner);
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

    const aggregate = Quote.aggregate([
      {
        $lookup: {
          from: "opportunities",
          localField: "opportunity",
          foreignField: "_id",
          as: "opportunity",
        },
      },
      {
        $unwind: {
          path: "$opportunity",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "quote_statuses",
          localField: "status",
          foreignField: "_id",
          as: "status",
        },
      },
      {
        $unwind: {
          path: "$status",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $match: {
          $and: [
            query,
            {
              $or: [
                { name: { $regex: search, $options: "i" } },
                { number: { $regex: search, $options: "i" } },
                { "opportunity.name": { $regex: search, $options: "i" } },
              ],
            },
          ],
        },
      },
    ]);

    const quotes = await Quote.aggregatePaginate(aggregate, paginateOptions);
    return quotes;
  },
  findAll: async (opts = {}) => {
    let query = {};

    if (!opts.allData) {
      query.isDeleted = false;
    }

    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }

    if (opts._id) {
      query._id = opts._id;
    }

    if (opts.opportunity) {
      query.opportunity = opts.opportunity;
    }

    if (opts.status) {
      query.status = opts.status;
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

    if(opts.createdDate){
      query.createdDate = opts.createdDate;
    }

    // console.log(query)

    return await Quote.find(query)
      .populate([
        { path: "opportunity", select: "_id name" },
        { path: "status", select: "_id name" },
      ])
      .select(
        "_id number name opportunity totalPrice grandTotal status owner createdDate createdBy areas sectors"
      )
      .lean();
  },
  findOne: async (params = {}) => {
    params.isDeleted = false;

    let quote = await Quote.findOne(params)
      .populate([
        {
          path: "opportunity",
          select: "_id name",
          populate: {
            path: "account",
            select: "_id name",
          },
        },
        { path: "contact", select: "_id name" },
        { path: "status", select: "_id name" },
        { path: "officeCountry", select: "_id name" },
        { path: "officeProvince", select: "_id name country" },
        { path: "officeCity", select: "_id name province" },
        { path: "factoryCountry", select: "_id name" },
        { path: "factoryProvince", select: "_id name country" },
        { path: "factoryCity", select: "_id name province" },
      ])
      .select(
        "-__v -isDeleted -areas -sectors -createdBy -organization -updatedBy -updatedDate"
      )
      .lean();

    if (!quote) {
      return;
    }

    return quote;
  },
  create: async (params = {}, session) => {
    return await Quote.create(params);
  },
  update: async (id, params = {}) => {
    let quote = await Quote.findById(id);
    if (!quote) {
      return;
    }

    quote.set(params);
    let updatedQuote = await quote.save();
    return updatedQuote;
  },
  updateMany: async (filter = {}, params = {}) => {
    let quotes = await Quote.find(filter);
    if (!quotes.length) {
      return;
    }

    let updatedQuotes = await Quote.updateMany(filter, params);
    let response = await Quote.find(filter);
    return response;
  },
};

module.exports = QuoteQuery;
