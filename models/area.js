const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");
const { paginate } = require("mongoose-paginate-v2");

const areaSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      index: {
        collation: { locale: 'en', strength: 2 }
      }
    },
    description: String,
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
    isUsed: {
      type: Boolean,
      required: true,
      default: false,
    }
  },
  {
    collection: "areas",
    timestamps: { updatedAt: "updatedDate", createdAt: "createdDate" },
  }
);

areaSchema.plugin(idValidator);
areaSchema.plugin(aggregatePaginate);
areaSchema.plugin(mongoosePaginate);

mongoose.model("Area", areaSchema);

const Area = mongoose.model("Area");

const AreaQuery = {
  search: async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";

    search = new RegExp(search, "i");

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
      sort: opts.sortBy || "-createdDate",
      select: "-createdDate -updatedBy -updatedDate -isDeleted -__v",
      collation: {locale: "en" }
    };

    let query = {
      isDeleted: false,
    };

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization)
    }

    const areas = await Area.paginate(
      {
        $and: [
          query,
          {
            $or: [
              { name: search },
              { description: search }
            ],
          },
        ],
      },
      paginateOptions
    );

    return areas;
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

    return await Area.aggregate([
      [
        {
          $lookup: {
            from: "sectors",
            let: {area: "$_id",},
            pipeline: [
              {$match: {$expr: {$and: [{$eq: ["$area", "$$area"],},{$eq: ["$isDeleted", false]}],},},              },
              {$project: {_id: 1,name: 1,description: 1,},},
            ],
            as: "sectors",
          },
        },
        { $match : query },
        {$unwind: {path: "$sectors",preserveNullAndEmptyArrays: true},},
        {
          $group: {
            _id: "$_id",
            name: {$first: "$name",},
            description: {$first: "$description",},
            sectors: {$push: {_id: "$sectors._id",name: "$sectors.name",description: "$sectors.description",},
            },
          },
        },
      ],
    ]);
  },

  findOne: async (params = {}) => {
    let query = {
      ...params,
      isDeleted: false,
    };
    
    if (query.organization) {
      query.organization = new mongoose.Types.ObjectId(params.organization)
    }
    
    let area = await Area.findOne(query).select("-__v -isDeleted").lean();
    if (!area) {
      return;
    }

    return area;
  },

  create: async (params = {}) => {
    return await Area.create(params);
  },

  update: async (id, params = {}) => {
    let area = await Area.findById(id);

    if (!area) {
      return;
    }

    area.set(params);
    return await area.save();
  },

  updateMany: async (filter = {}, params = {}) => {
    let areas = await Area.find(filter)
    if (!areas.length) {
      return
    }

    let updatedAreas = await Area.updateMany(filter, params)
    return updatedAreas
  },

};

module.exports = AreaQuery;
