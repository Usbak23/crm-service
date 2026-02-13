const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const accessTypeSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    description: String,
    accessMenu: {
      type: Schema.Types.ObjectId,
      ref: "AccessMenu",
      required: true,
    },
    isDeleted: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  { collection: "access_types" }
);

accessTypeSchema.plugin(idValidator);

mongoose.model("AccessType", accessTypeSchema);

const AccessType = mongoose.model("AccessType");

const AccessTypeQuery = {
  findAll: async (opts = {}) => {
    let query = {};
    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }
    if (opts.accessMenu) {
      query.accessMenu = opts.accessMenu;
    }
    return await AccessType.find(query).select("-__v -isDeleted").lean();
  },
};

module.exports = AccessTypeQuery;
