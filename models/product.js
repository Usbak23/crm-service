const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");

const aggregation = require("../aggregates/index");

const productSchema = new Schema(
  {
    category: {
      type: Schema.Types.ObjectId,
      ref: "ProductCategory",
    },
    subCategory: {
      type: Schema.Types.ObjectId,
      ref: "ProductSubCategory",
    },
    name: {
      type: String,
      required: true,
      index: {
        collation: { locale: "en", strength: 2 },
      },
    },
    code: { type: String },
    description: { type: String },
    productDescription: { type: Array },
    stock: {
      type: Number,
      default: 0,
    },
    price: {
      type: Number,
      default: 0,
    },
    owner: {
      type: Schema.Types.ObjectId,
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
  },
  { timestamps: { updatedAt: "updatedDate", createdAt: "createdDate" } }
);

productSchema.index({
  organization: 1,
  category: 1,
  subCategory: 1,
  code: 1,
  name: 1,
  description: 1,
});
productSchema.plugin(idValidator);
productSchema.plugin(aggregatePaginate);

mongoose.model("Product", productSchema);

const Product = mongoose.model("Product");

const ProductQuery = {
  search: async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";
    search = new RegExp(search, "i");
    let query = {
      isDeleted: false,
    };

    if (opts.subCategory) {
      query["subCategory._id"] = new mongoose.Types.ObjectId(opts.subCategory);
    }

    if (opts.category) {
      query["category._id"] = new mongoose.Types.ObjectId(opts.category);
    }

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    if (opts.owner) {
      query.owner = new mongoose.Types.ObjectId(opts.owner);
    }

    let sortField = {
      name: "name",
      "-name": "-name",
      code: "code",
      "-code": "-code",
      description: "description",
      "-description": "-description",
      category: "category.name",
      "-category": "-category.name",
      subCategory: "subCategory.name",
      "-subCategory": "-subCategory.name",
    };

    let sort = sortField[opts.sortBy];

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
      sort: sort || "-createdDate",
      collation: { locale: "en" },
    };

    const aggregate = Product.aggregate([
      {
        $lookup: {
          from: "product_categories",
          localField: "category",
          foreignField: "_id",
          as: "category",
        },
      },
      {
        $lookup: {
          from: "product_sub_categories",
          localField: "subCategory",
          foreignField: "_id",
          as: "subCategory",
        },
      },
      { $unwind: "$category" },
      { $unwind: "$subCategory" },
      {
        $match: {
          $and: [
            query,
            {
              $or: [
                { name: search },
                { code: search },
                { description: search },
                {
                  "productDescription.value": search,
                },
                { "subCategory.name": search },
                { "category.name": search },
                { stock: parseInt(opts.search) },
              ],
            },
          ],
        },
      },
      {
        $project: {
          _id: 1,
          stock: 1,
          price: 1,
          name: 1,
          code: 1,
          productDescription: 1,
          description: 1,
          owner: 1,
          createdDate: 1,
          category: { name: 1, _id: 1 },
          subCategory: { _id: 1, name: 1 },
        },
      },
    ]);

    const products = await Product.aggregatePaginate(
      aggregate,
      paginateOptions
    );

    return products;
  },
  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false,
    };

    if (opts._id) {
      query._id = opts._id;
    }

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    if (opts.name) {
      query.name = new RegExp(opts.name, "i");
    }

    const products = await Product.find(query)
      .populate([
        { path: "category", select: "_id name" },
        { path: "subCategory", select: "_id name" },
      ])
      .select("-__v -isDeleted -updatedBy -createdBy -updatedDate")
      .lean();

    return products;
  },
  findOne: async (params = {}) => {
    params.isDeleted = false;

    return await Product.findOne(params)
      .populate([
        { path: "category", select: "_id name" },
        { path: "subCategory", select: "_id name" },
      ])
      .select("-__v -isDeleted -createdBy -updatedBy")
      .lean();
  },
  create: async (params = {}) => {
    return await Product.create(params);
  },
  update: async (id, params = {}) => {
    let product = await Product.findById(id);

    if (!product) {
      return;
    }

    product.set(params);
    const updatedProduct = await product.save();
    return updatedProduct;
  },
  updateOne: async (id, params = {}) => {
    return await Product.updateOne({ _id: id }, params);
  },
  updateMany: async (filter = {}, params = {}) => {
    const products = await Product.find(filter);

    if (!products.length) {
      return;
    }

    const updatedProducts = await Product.updateMany(filter, params);
    return updatedProducts;
  },

  countDocuments: async (filter = {}) => {
    let numberOfDocuments = await Product.countDocuments({
      ...filter,
      isDeleted: false,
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

    return await Product.aggregate(params);
  },
};

module.exports = ProductQuery;
