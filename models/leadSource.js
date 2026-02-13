const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const leadSourceSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    isDeleted: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  { collection: "lead_sources" }
);

leadSourceSchema.plugin(idValidator);

mongoose.model("LeadSource", leadSourceSchema);

const LeadSource = mongoose.model("LeadSource");

const LeadSourceQuery = {
  findOne: async (params = {}) => {
    params.isDeleted = false;

    return await LeadSource.findOne(params).lean()
    
  },
  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false
    };
    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }
    return await LeadSource.find(query).select("-__v -isDeleted").lean();
  },
};

module.exports = LeadSourceQuery;
