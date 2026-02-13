const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");
require("mongoose-type-email");

const userSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
    },
    name: {
      type: String,
      required: true,
    },
    email: {
      type: mongoose.SchemaTypes.Email,
      required: true,
    },
    role: {
      type: Schema.Types.ObjectId,
      ref: "Role",
      required: true,
    },
    groups: [
      {
        type: Schema.Types.ObjectId,
        ref: "Group",
        required: true,
      },
    ],
    manager: {
      type: Schema.Types.ObjectId,
    },
    organization: {
      type: Schema.Types.ObjectId,
    },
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
    hadOnBoarding: {
      type: Boolean,
      default: false,
    },
    onBoardingDate: Date,
    confirmationStatus: {
      type: String,
      enum: ["Pending", "Completed"],
    },
    jobTitle: String,
    onBoarding: {
      lead: { type: Boolean, default: false },
    },
  },
  {
    collection: "users",
    timestamps: { updatedAt: "updatedDate", createdAt: "createdDate" },
  }
);

userSchema.index({
  organization: 1,
  group: 1,
  createdBy: 1,
  name: 1,
  email: 1,
  role: 1,
  manager: 1,
});
userSchema.plugin(idValidator);
userSchema.plugin(aggregatePaginate);
userSchema.plugin(mongoosePaginate);

mongoose.model("User", userSchema);

const User = mongoose.model("User");

const UserQuery = {
  search: async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";

    search = new RegExp(search, "i");

    // let paginateOptions = {
    //   page: opts.page ? opts.page : 1,
    //   limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
    //   sort: opts.sortBy || "-createdDate",
    //   select: "-createdDate -updatedBy -updatedDate -isDeleted -__v",
    //   lean: true,
    //   populate: [
    //     { path: "groups", select: "_id name" },
    //     { path: "role", select: "_id name" },
    //   ],
    //   collation: { locale: "en" },
    // };

    let sortField = {
      name: "lowername",
      "-name": "-lowername",
      role: "role.name",
      "-role": "-role.name",
    };

    let sort = sortField[opts.sortBy];

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
      sort: sort || "-createdDate",
    };

    let query = {
      isDeleted: false,
    };

    if (opts.createdBy) {
      query.createdBy = opts.createdBy;
    }

    if (opts.manager) {
      query.manager = opts.manager;
    }

    if (opts.role) {
      query.role = opts.role;
    }

    if (opts.group) {
      query["groups._id"] = new mongoose.Types.ObjectId(opts.group);
    }

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    const aggregate = User.aggregate([
      {
        $lookup: {
          from: "groups",
          localField: "groups",
          foreignField: "_id",
          as: "groups",
        },
      },
      {
        $lookup: {
          from: "roles",
          localField: "role",
          foreignField: "_id",
          as: "role",
        },
      },
      { $unwind: "$role" },
      {
        $match: {
          $and: [
            query,
            {
              $or: [
                { name: search },
                { email: search },
                { "groups.name": search },
                { "role.name": search },
              ],
            },
          ],
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          confirmationStatus: 1,
          lowername: { $toLower: "$name" },
          email: 1,
          createdBy: 1,
          createdDate: 1,
          manager: 1,
          role: { name: 1, _id: 1 },
          groups: { _id: 1, name: 1 },
        },
      },
    ]);

    const users = await User.aggregatePaginate(aggregate, paginateOptions);

    // const users = await User.paginate(
    //   {
    //     $and: [
    //       query,
    //       {
    //         $or: [
    //           {
    //             name: search,
    //           },
    //           {
    //             email: search,
    //           },
    //         ],
    //       },
    //     ],
    //   },
    //   paginateOptions
    // );

    return users;
  },

  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false,
    };

    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }

    if (opts.manager) {
      query.manager = opts.manager;
    }

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    return await User.find(query)
      .populate([
        { path: "groups", select: "_id name" },
        { path: "role", select: "_id name" },
      ])
      .select("-__v -isDeleted")
      .lean();
  },

  findOne: async (params = {}) => {
    let query = {
      ...params,
      isDeleted: false,
    };
    let user = await User.findOne(query)
      .populate([
        { path: "groups", select: "_id name area sector" },
        {
          path: "role",
          select: "_id name accessMenus",
          populate: [
            {
              path: "accessMenus.CRM.accessMenu",
              select: "_id name",
            },
            {
              path: "accessMenus.CRM.accessTypes",
              select: "_id name",
            },
            {
              path: "accessMenus.SmartDoc.accessMenu",
              select: "_id name",
            },
            {
              path: "accessMenus.SmartDoc.accessTypes",
              select: "_id name",
            },
          ],
        },
      ])
      .select("-__v -isDeleted")
      .lean();
    if (!user) {
      return;
    }

    return user;
  },

  findManager: async (opts = {}) => {
    return await User.findOne({ user: opts.user }).select("manager").lean();
  },

  findAllManager: async (opts = {}) => {
    let query = {
      isDeleted: false,
    };

    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }

    if (opts.groups) {
      query.groups = { $in: opts.groups };
    }
    query.confirmationStatus = { $in: [null, "Completed"] };

    let response = await User.find(query)
      .populate([
        { path: "groups", select: "_id name" },
        { path: "role", select: "_id name" },
      ])
      .select("-__v -isDeleted")
      .lean();

    return response;
  },

  create: async (params = {}) => {
    return await User.create(params);
  },

  update: async (id, params = {}) => {
    let user = await User.findById(id);

    if (!user) {
      return;
    }

    user.set(params);
    return await user.save();
  },

  countDocuments: async (filter = {}) => {
    let numberOfDocuments = await User.countDocuments({
      ...filter,
      isDeleted: false,
    });
    return numberOfDocuments;
  },
};

module.exports = UserQuery;
