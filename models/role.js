const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");

const roleSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      index: {
        collation: { locale: 'en', strength: 2 }
      }
    },
    accessMenus: {
      CRM: [
        {
          accessMenu: {
            type: Schema.Types.ObjectId,
            ref: "AccessMenu",
            required: true,
          },
          accessTypes: [
            {
              type: Schema.Types.ObjectId,
              ref: "AccessType",
              required: true,
            },
          ],
        },
      ],
      SmartDoc: [
        {
          accessMenu: {
            type: Schema.Types.ObjectId,
            ref: "AccessMenu",
            required: true,
          },
          accessTypes: [
            {
              type: Schema.Types.ObjectId,
              ref: "AccessType",
              required: true,
            },
          ],
        },
      ],
    },
    organization: Schema.Types.ObjectId,
    isDeleted: {
      type: Boolean,
      required: true,
      default: false,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
    },
    updatedDate: {
      type: Date,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
    },
  },
  {
    collection: "roles",
    timestamps: { updatedAt: "updatedDate", createdAt: "createdDate" },
  }
);

roleSchema.plugin(idValidator);
roleSchema.plugin(aggregatePaginate);
roleSchema.plugin(mongoosePaginate);

mongoose.model("Role", roleSchema);

const Role = mongoose.model("Role");

const RoleQuery = {
  search: async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";

    search = new RegExp(search, "i");

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
      sort: opts.sortBy || "-createdDate",
      select: "-createdDate -updatedBy -updatedDate -isDeleted -__v",
      lean: true,
      populate: [
        { path: "accessMenus.CRM.accessMenu", select: "_id name" },
        { path: "accessMenus.CRM.accessTypes", select: "_id name" },
        { path: "accessMenus.SmartDoc.accessMenu", select: "_id name" },
        { path: "accessMenus.SmartDoc.accessTypes", select: "_id name" },
      ],
      collation: { locale: "en" },
    };

    let query = {
      isDeleted: false,
    };

    if (opts.createdBy) {
      query.createdBy = opts.createdBy;
    }

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization)
    }

    const roles = await Role.paginate(
      {
        $and: [
          query,
          {
            $or: [
              {
                name: search,
              },
            ],
          },
        ],
      },
      paginateOptions
    );

    return roles;
  },

  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false,
    };

    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization)
    }

    return await Role.find(query)
      .populate([
        { path: "accessMenus.CRM.accessMenu", select: "_id name" },
        { path: "accessMenus.CRM.accessTypes", select: "_id name" },
        { path: "accessMenus.SmartDoc.accessMenu", select: "_id name" },
        { path: "accessMenus.SmartDoc.accessTypes", select: "_id name" },
      ])
      .select("-__v -isDeleted")
      .lean();
  },

  findOne: async (params = {}) => {
    let query = {
      ...params,
      isDeleted: false,
    };

    if (query.organization) {
      query.organization = new mongoose.Types.ObjectId(params.organization)
    }
    
    let role = await Role.findOne(query)
      .populate([
        { path: "accessMenus.CRM.accessMenu", select: "_id name" },
        { path: "accessMenus.CRM.accessTypes", select: "_id name" },
        { path: "accessMenus.SmartDoc.accessMenu", select: "_id name" },
        { path: "accessMenus.SmartDoc.accessTypes", select: "_id name" },
      ])
      .select("-__v -isDeleted")
      .lean();
    if (!role) {
      return;
    }

    return role;
  },

  create: async (params = {}) => {
    return await Role.create(params);
  },

  update: async (id, params = {}) => {
    let role = await Role.findById(id);

    if (!role) {
      return;
    }

    role.set(params);
    return await role.save();
  },
};

module.exports = RoleQuery;
