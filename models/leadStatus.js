const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const leadStatusSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    isDeleted: {
      type: Boolean,
      required: true,
      default: false,
    },
    isVisible: {
      type: Boolean,
      required: true,
      default: true,
    },
  },
  { collection: "lead_statuses" }
);

leadStatusSchema.plugin(idValidator);

mongoose.model("LeadStatus", leadStatusSchema);

const LeadStatus = mongoose.model("LeadStatus");

const LeadStatusQuery = {
  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false,
      isVisible: true,
    };
    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }
    return await LeadStatus.find(query).select("-__v -isDeleted").lean();
  },

  findOne: async (opts = {}) => {
    return await LeadStatus.findOne(opts).select("-__v -isDeleted").lean();
  },
};

module.exports = LeadStatusQuery;
