const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const packageMenuSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    menus: [
      {
        type: Schema.Types.ObjectId,
        ref: "AccessMenu",
        required: true,
      },
    ],
  },
  { collection: "package_menus" }
);

packageMenuSchema.plugin(idValidator);

mongoose.model("PackageMenu", packageMenuSchema);

const PackageMenu = mongoose.model("PackageMenu");

const PackageMenuQuery = {
  findByMembership: async (opts = {}) => {
    let query = {};

    if (opts.name) {
      query.name = opts.name;
    }

    return await PackageMenu.findOne(query).populate([
      { path: "menus", select: "_id name appAccess" },
    ])
  },
  findOne: async (opts = {}) => {
    let query = {};

    if (opts.name) {
      query.name = opts.name;
    }

    return await PackageMenu.findOne(query)
  }
};

module.exports = PackageMenuQuery;
