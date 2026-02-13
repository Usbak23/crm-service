const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const mongoosePaginate = require("mongoose-paginate-v2");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");

const sectorSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      index: {
        collation: { locale: "en", strength: 2 },
      },
    },
    description: String,
    area: {
      type: Schema.Types.ObjectId,
      ref: "Area",
      required: true,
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
    isUsed: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  {
    collection: "sectors",
    timestamps: { updatedAt: "updatedDate", createdAt: "createdDate" },
  }
);

sectorSchema.plugin(idValidator);
sectorSchema.plugin(mongoosePaginate);
sectorSchema.plugin(aggregatePaginate);

mongoose.model("Sector", sectorSchema);

const Sector = mongoose.model("Sector");

const SectorQuery = {
  search: async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";

    search = new RegExp(search, "i");

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
      sort: opts.sortBy || "-createdDate",
      select: "-createdDate -updatedBy -updatedDate -isDeleted -__v",
      lean: true,
      populate: [{ path: "area", select: "_id name" }],
      collation: { locale: "en" },
    };

    let query = {
      isDeleted: false,
    };

    if (opts.area) {
      query.area = opts.area;
    }

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization)
    }

    const sectors = await Sector.paginate(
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

    return sectors;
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

    if (opts.area) {
      query.area = new mongoose.Types.ObjectId(opts.area)
    }

    return await Sector.find(query)
      .populate([{ path: "area", select: "_id name" }])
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
    
    let sector = await Sector.findOne(query)
      .populate([{ path: "area", select: "_id name" }])
      .select("-__v -isDeleted")
      .lean();
    if (!sector) {
      return;
    }

    return sector;
  },

  create: async (params = {}) => {
    return await Sector.create(params);
  },

  update: async (id, params = {}) => {
    let sector = await Sector.findById(id);

    if (!sector) {
      return;
    }

    sector.set(params);
    return await sector.save();
  },

  updateMany: async (filter = {}, params = {}) => {
    let sectors = await Sector.find(filter);
    if (!sectors.length) {
      return;
    }

    let updatedSectors = await Sector.updateMany(filter, params);
    let response = await Sector.find(filter);
    return response;
  },

  countDocuments: async (filter = {}) => {
    let numberOfDocuments = await Sector.countDocuments({
      ...filter,
      isDeleted: false,
    });
    return numberOfDocuments;
  },
};

module.exports = SectorQuery;
