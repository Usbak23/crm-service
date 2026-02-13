const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const accessMenuSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    description: String,
    isDeleted: {
      type: Boolean,
      required: true,
      default: false,
    },
    appAccess: {
      type: String,
      enum: ["CRM", "Smart Docs", "All"],
      required: true,
    },
  },
  { collection: "access_menus" }
);

accessMenuSchema.plugin(idValidator);

mongoose.model("AccessMenu", accessMenuSchema);

const AccessMenu = mongoose.model("AccessMenu");

const AccessMenuQuery = {
  findAll: async (opts = {}) => {
    let query = {};
    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }

    return await AccessMenu.find(query).select("-__v -isDeleted").lean();
  },
  generateAll: async () => {
    return await AccessMenu.aggregate([
      {
        $lookup: {
          from: "access_types",
          localField: "_id",
          foreignField: "accessMenu",
          as: "access_types",
        },
      },
      {
        $project: {
          _id: 0,
          accessMenu: "$_id",
          accessTypes: "$access_types._id",
        },
      },
    ]);
  },
};

module.exports = AccessMenuQuery;
