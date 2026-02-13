const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const mongoosePaginate = require("mongoose-paginate-v2");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");

const quoteProductSchema = new Schema(
  {
    quote: {
      type: Schema.Types.ObjectId,
      ref: "Quote",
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
    collection: "quote_products",
    timestamps: { createdAt: "createdDate" },
  }
);

quoteProductSchema.plugin(idValidator);
quoteProductSchema.plugin(mongoosePaginate);
quoteProductSchema.plugin(aggregatePaginate);

mongoose.model("QuoteProduct", quoteProductSchema);

const QuoteProduct = mongoose.model("QuoteProduct");

const QuoteProductQuery = {
  search: async (opts = {}, quote) => {
    let search = typeof opts.search === "string" ? opts.search : "";
    search = new RegExp(search, "i");
    let query = {
      quote: quote,
      isDeleted: false,
    };

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
      collation: { locale: "en" },
    };

    const aggregate = QuoteProduct.aggregate([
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
                { "product.productDescription.value": search },
              ],
            },
          ],
        },
      },
      {
        $project: {
          _id: "$product._id",
          name: "$product.name",
          code: "$product.code",
          description: "$product.description",
          productDescription: "$product.productDescription",
          price: "$product.price",
          qty: 1,
          salesPrice: 1,
          totalPrice: 1,
          discount: 1,
        },
      },
    ]);

    const quoteProducts = await QuoteProduct.aggregatePaginate(
      aggregate,
      paginateOptions
    );

    return quoteProducts;
  },
  findAll: async (opts = {}) => {
    let query = {
      ...opts,
      isDeleted: false,
    };

    return await QuoteProduct.find(query)
      .populate([{ path: "product", select: "_id name price code productDescription" }])
      .select()
      .lean();
  },
  update: async (id, params = {}) => {
    let quoteProduct = await QuoteProduct.findById(id);
    if (!quoteProduct) {
      return;
    }

    quoteProduct.set(params);
    let updated = await quoteProduct.save();
    return updated;
  },
  createMany: async (params = []) => {
    return await QuoteProduct.insertMany(params);
  },
  updateMany: async (filter = {}, params = {}) => {
    const quoteProducts = await QuoteProduct.find(filter);

    if (!quoteProducts.length) {
      return;
    }

    const updatedQuoteProducts = await QuoteProduct.updateMany(filter, params);
    return updatedQuoteProducts;
  },
};

module.exports = QuoteProductQuery;
