const mongoose = require("mongoose");
const Opportunity = require("./opportunity");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");

const opportunityProductSchema = new Schema(
  {
    opportunity: {
      type: Schema.Types.ObjectId,
      ref: "Opportunity",
    },
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
    },
    qty: {
      type: Number,
      default: 0,
    },
    salesPrice: {
      type: Number,
      default: 0,
    },
    listPrice: {
      type: Number,
      default: 0,
    },
    discount: {
      type: Number,
      default: 0,
    },
    totalPrice: {
      type: Number,
      default: 0,
    },
    isDeleted: {
      type: Boolean,
      required: true,
      default: false,
    },
    createdDate: Date,
  },
  {
    collection: "opportunity_products",
    timestamps: { createdAt: "createdDate" },
  }
);

opportunityProductSchema.plugin(idValidator);
opportunityProductSchema.plugin(aggregatePaginate);

mongoose.model("OpportunityProduct", opportunityProductSchema);

const OpportunityProduct = mongoose.model("OpportunityProduct");

const OpportunityProductQuery = {
  findAll: async (opts = {}) => {
    let query = {
      ...opts,
      isDeleted: false,
    };

    return await OpportunityProduct.find(query)
      .populate([{ path: "product", select: "_id name price productDescription code stock owner" }])
      .select()
      .lean();
  },
  findOne: async (params = {}) => {
    params.isDeleted = false;

    const opportunityProduct = await OpportunityProduct.findOne(params)
      .populate([
        { path: "opportunity", select: "_id name" },
        { path: "product", select: "_id name" },
      ])
      .select("-__v -isDeleted -createdDate -updatedDate -updatedAt")
      .lean();

    if (!opportunityProduct) {
      return;
    }

    return opportunityProduct;
  },
  create: async (params = {}) => {
    return await OpportunityProduct.create(params);
  },
  createMany: async (params = []) => {
    return await OpportunityProduct.insertMany(params);
  },
  bulkWrite: async (params = []) => {
    return await OpportunityProduct.bulkWrite(params);
  },
  updateMany: async (filter = {}, params = {}) => {
    const opportunityProducts = await OpportunityProduct.find(filter);

    if (!opportunityProducts.length) {
      return;
    }

    const updatedOpportunityProducts = await OpportunityProduct.updateMany(
      filter,
      params
    );
    return updatedOpportunityProducts;
  },

  updateOne: async (id, params = {}) => {
    return await OpportunityProduct.updateOne({ _id: id }, params);
  },

  search: async (opts = {}, opportunityId) => {
    let search = typeof opts.search === "string" ? opts.search : "";
    search = new RegExp(search, "i");
    let query = {
      opportunity: opportunityId,
      isDeleted: false,
    };

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
      collation: { locale: "en" },
    };

    const aggregate = OpportunityProduct.aggregate([
      {
        $lookup: {
          from: "products",
          localField: "product",
          foreignField: "_id",
          as: "product",
        },
      },
      {
        $unwind: {
          path: "$product",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $match: {
          $and: [
            query,
            {
              $or: [
                { "product.name": search },
                { "product.description": search },
                { "product.code": search },
              ],
            },
          ],
        },
      },
      {
        $project: {
          _id: 1,
          name: "$product.name",
          code: "$product.code",
          description: "$product.description",
          price: "$product.price",
          qty: 1,
          salesPrice: 1,
          totalPrice: 1,
          discount: 1,
        },
      },
    ]);

    const opportunities = await OpportunityProduct.aggregatePaginate(
      aggregate,
      paginateOptions
    );

    return opportunities;
  },
};

module.exports = OpportunityProductQuery;
