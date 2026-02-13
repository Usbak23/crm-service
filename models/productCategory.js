const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const paginate = require("mongoose-paginate-v2");

const productCategorySchema = new Schema(
  {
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
    collection: "product_categories",
    timestamps: { updatedAt: "updatedDate", createdAt: "createdDate" },
  }
);

productCategorySchema.index({
  organization: 1,
  createdBy: 1,
  name: 1,
  description: 1,
});
productCategorySchema.plugin(idValidator);
productCategorySchema.plugin(paginate);

mongoose.model("ProductCategory", productCategorySchema);

const ProductCategory = mongoose.model("ProductCategory");

const ProductCategoryQuery = {
  search: async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";
    search = new RegExp(search, "i");

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
      sort: opts.sortBy || "-createdDate",
      select: "name description createdBy",
      collation: { locale: "en" },
    };

    let query = { isDeleted: false };

    if (opts.name) {
      query.name = opts.name;
    }

    if (opts.description) {
      query.description = opts.description;
    }

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    if (opts.createdBy) {
      query.createdBy = new mongoose.Types.ObjectId(opts.createdBy);
    }

    const productCategories = await ProductCategory.paginate(
      {
        $and: [
          query,
          {
            $or: [{ name: search }, { description: search }],
          },
        ],
      },
      paginateOptions
    );

    return productCategories;
  },
  findAllSearch: async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";
    search = new RegExp(search, "i");

    let query = {
      isDeleted: false,
    };

    if (opts.organization) {
      query.organization = opts.organization;
    }

    return await ProductCategory.find({
      $and: [
        query,
        {
          $or: [{ name: search }, { description: search }],
        },
      ],
    })
      .select("name description createdBy")
      .lean();
  },
  findAll: async (opts = {}) => {
    let query = {
      ...opts,
      isDeleted: false,
    };

    return await ProductCategory.find(query)
      .select("name description createdBy")
      .lean();
  },
  findOne: async (params = {}) => {
    let query = {
      ...params,
      isDeleted: false,
    };

    return await ProductCategory.findOne(query)
      .select("name description createdBy")
      .lean();
  },
  create: async (params = {}) => {
    return await ProductCategory.create(params);
  },
  update: async (id, params = {}) => {
    let productCategory = await ProductCategory.findById(id);
    if (!productCategory) {
      return;
    }

    productCategory.set(params);
    const updatedProductCategory = await productCategory.save();
    return updatedProductCategory;
  },
  updateMany: async (filter = {}, params = {}) => {
    const productCategories = await ProductCategory.find(filter);

    if (!productCategories.length) {
      return;
    }

    const updatedProductCategories = await ProductCategory.updateMany(
      filter,
      params
    );
    return updatedProductCategories;
  },
};

module.exports = ProductCategoryQuery;
