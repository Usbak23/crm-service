const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");

const productSubCategorySchema = new Schema(
  {
    category: {
      type: Schema.Types.ObjectId,
      ref: "ProductCategory",
    },
    name: {
      type: String,
      required: true,
      index: {
        collation: { locale: "en", strength: 2 },
      },
    },
    code: {
      type: String,
      required: false,
    },
    description: {
      type: String,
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
  },
  {
    collection: "product_sub_categories",
    timestamps: { updatedAt: "updatedDate", createdAt: "createdDate" },
  }
);

productSubCategorySchema.index({
  organization: 1,
  createdBy: 1,
  category: 1,
  name: 1,
  description: 1,
});
productSubCategorySchema.plugin(idValidator);
productSubCategorySchema.plugin(aggregatePaginate);

mongoose.model("ProductSubCategory", productSubCategorySchema);

const ProductSubCategory = mongoose.model("ProductSubCategory");

const ProductSubCategoryQuery = {
  search: async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";
    search = new RegExp(search, "i");
    let query = {
      isDeleted: false,
    };

    if (opts.category) {
      query["category._id"] = new mongoose.Types.ObjectId(opts.category);
    }

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    if (opts.createdBy) {
      query.createdBy = new mongoose.Types.ObjectId(opts.createdBy);
    }

    let sortField = {
      name: "name",
      "-name": "-name",
      description: "description",
      "-description": "-description",
      category: "category.name",
      "-category": "-category.name",
    };

    let sort = sortField[opts.sortBy];

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
      sort: sort || "-createdDate",
      collation: { locale: "en" },
    };

    const aggregate = ProductSubCategory.aggregate([
      {
        $lookup: {
          from: "product_categories",
          localField: "category",
          foreignField: "_id",
          as: "category",
        },
      },
      { $unwind: "$category" },
      {
        $match: {
          $and: [
            query,
            {
              $or: [
                { name: search },
                { description: search },
                { "category.name": search },
              ],
            },
          ],
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          description: 1,
          createdDate: 1,
          createdBy: 1,
          category: { name: 1, _id: 1 },
        },
      },
    ]);

    const productSubCategories = await ProductSubCategory.aggregatePaginate(
      aggregate,
      paginateOptions
    );

    return productSubCategories;
  },
  findAllSearch: async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";
    search = new RegExp(search, "i");

    let query = {
      isDeleted: false,
    };

    if (opts.category) {
      query["category._id"] = new mongoose.Types.ObjectId(opts.category);
    }

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    const aggregate = await ProductSubCategory.aggregate([
      {
        $lookup: {
          from: "product_categories",
          localField: "category",
          foreignField: "_id",
          as: "category",
        },
      },
      { $unwind: "$category" },
      {
        $match: {
          $and: [
            query,
            {
              $or: [
                { name: search },
                { description: search },
                { "category.name": search },
              ],
            },
          ],
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          description: 1,
          createdBy: 1,
          category: { name: 1, _id: 1 },
        },
      },
    ]);

    return aggregate;
  },
  findAll: async (opts = {}) => {
    let query = {
      ...opts,
      isDeleted: false,
    };

    return await ProductSubCategory.find(query)
      .populate({ path: "category", select: "_id name" })
      .select("name description createdBy")
      .lean();
  },
  findOne: async (params = {}) => {
    let query = {
      ...params,
      isDeleted: false,
    };

    return await ProductSubCategory.findOne(query)
      .populate({ path: "category", select: "_id name" })
      .select("name description")
      .lean();
  },
  create: async (params = {}) => {
    return await ProductSubCategory.create(params);
  },
  update: async (id, params = {}) => {
    let productSubCategory = await ProductSubCategory.findById(id);
    if (!productSubCategory) {
      return;
    }

    productSubCategory.set(params);
    const updatedProductSubCategory = await productSubCategory.save();
    return updatedProductSubCategory;
  },
  updateMany: async (filter = {}, params = {}) => {
    const productSubCategories = await ProductSubCategory.find(filter);

    if (!productSubCategories.length) {
      return;
    }

    const updatedProductSubCategories = await ProductSubCategory.updateMany(
      filter,
      params
    );
    return updatedProductSubCategories;
  },
};

module.exports = ProductSubCategoryQuery;
