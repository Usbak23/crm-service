const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");

const groupSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    area: {
      allArea: {
        type: Boolean,
        required: true,
        default: false,
      },
      areas: [
        {
          type: Schema.Types.ObjectId,
          ref: "Area",
          required: true,
        },
      ],
    },
    sector: {
      allSector: [
        {
          area: {
            type: Schema.Types.ObjectId,
            ref: "Area",
            required: true,
          },
          allSector: {
            type: Boolean,
            required: true,
            default: false,
          },
        },
      ],
      sectors: [
        {
          type: Schema.Types.ObjectId,
          ref: "Sector",
          required: true,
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
    collection: "groups",
    timestamps: { updatedAt: "updatedDate", createdAt: "createdDate" },
  }
);

groupSchema.plugin(idValidator);
groupSchema.plugin(aggregatePaginate);
groupSchema.plugin(mongoosePaginate);

mongoose.model("Group", groupSchema);

const Group = mongoose.model("Group");

const GroupQuery = {
  search: async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";
    let query = {
      isDeleted: false,
    };

    if (opts.area) {
      query["areas._id"] = new mongoose.Types.ObjectId(opts.area);
    }

    if (opts.sector) {
      query["sectors._id"] = new mongoose.Types.ObjectId(opts.sector);
    }

    if (opts.createdBy) {
      query.createdBy = opts.createdBy;
    }

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    search = new RegExp(search, "i");

    let sort = {
      name: "lowername",
      "-name": "-lowername",
    };

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
      sort: sort[opts.sortBy] || "-createdDate",
    };

    const aggregate = Group.aggregate([
      {
        $lookup: {
          from: "areas",
          localField: "area.areas",
          foreignField: "_id",
          as: "areas",
        },
      },
      {
        $lookup: {
          from: "sectors",
          localField: "sector.sectors",
          foreignField: "_id",
          as: "sectors",
        },
      },
      {
        $match: {
          $and: [
            query,
            {
              $or: [
                { name: search },
                { "areas.name": search },
                { "sectors.name": search },
              ],
            },
          ],
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          lowername: { $toLower: "$name" },
          createdDate: 1,
          createdBy: 1,
          area: {
            allArea: 1,
            areas: {
              $map: {
                input: "$areas",
                as: "areas",
                in: {
                  _id: "$$areas._id",
                  name: "$$areas.name",
                },
              },
            },
          },
          sector: {
            sectors: {
              $map: {
                input: "$sectors",
                as: "sectors",
                in: {
                  _id: "$$sectors._id",
                  name: "$$sectors.name",
                },
              },
            },
            allSector: 1,
          },
        },
      },
    ]);

    const groups = await Group.aggregatePaginate(aggregate, paginateOptions);

    return groups;
  },

  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false,
    };

    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }

    if (opts.allArea) {
      query["area.allArea"] = true;
    }

    if (opts.area && opts.allSector) {
      query["sector.allSector.area"] = new mongoose.Types.ObjectId(opts.area);
      query["sector.allSector.allSector"] = true;
    }

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    return await Group.find(query)
      .populate([
        { path: "area.areas", select: "_id name description" },
        { path: "sector.sectors", select: "_id name description" },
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
      query.organization = new mongoose.Types.ObjectId(params.organization);
    }

    let group = await Group.findOne(query)
      .populate([
        { path: "area.areas", select: "_id name description" },
        { path: "sector.sectors", select: "_id name description" },
      ])
      .select("-__v -isDeleted")
      .lean();
    if (!group) {
      return;
    }

    return group;
  },

  create: async (params = {}) => {
    return await Group.create(params);
  },

  update: async (id, params = {}) => {
    let group = await Group.findById(id);

    if (!group) {
      return;
    }

    group.set(params);
    return await group.save();
  },

  countDocuments: async (filter = {}) => {
    let numberOfDocuments = await Group.countDocuments({
      ...filter,
      isDeleted: false,
    });
    return numberOfDocuments;
  },

  findAllGroup: async (opts = {}) => {
    let query = {
      isDeleted: false,
    };

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    for (let i = 0; i < opts._id.length; i++) {
      opts._id[i] = new mongoose.Types.ObjectId(opts._id[i]);
    }

    if (opts._id) {
      query._id = { $in: opts._id };
    }

    //find all sector in that group
    let findSector = await Group.aggregate([
      {
        $lookup: {
          from: "sectors",
          localField: "sector.sectors",
          foreignField: "_id",
          as: "sector",
        },
      },
      {
        $match: query,
      },
      {
        $unwind: {
          path: "$sector",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $group: {
          _id: "id",
          sector: {
            $push: {
              id: "$sector._id",
            },
          },
        },
      },
      {
        $project: {
          sector: "$sector.id"
        }
      }
    ]);

    //find all group with that sector
    let findAllGroup = await Group.aggregate([
      {
        $match:{
          "sector.sectors": { $in: findSector[0].sector },
          isDeleted: false
        }
      },
      {
        $group: {
          _id: "id",
          groups: {
            $push: {
              id: "$_id",
            },
          },
        },
      },
      {
        $project: {
          groups: "$groups.id"
        }
      }
    ]
    );

    //return array of id group
    return findAllGroup;
  },
};

module.exports = GroupQuery;
