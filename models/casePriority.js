const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const casePrioritySchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  isDeleted: {
    type: Boolean,
    required: true,
    default: false
  }
}, { collection: 'case_priorities'});

casePrioritySchema.plugin(idValidator);

mongoose.model("CasePriority", casePrioritySchema);

const CasePriority = mongoose.model("CasePriority")

const CasePriorityQuery = {
  findOne: async (params = {}) => {
    params.isDeleted = false;

    return await CasePriority.findOne(params).lean()
    
  },
  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false
    };
    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }

    return await CasePriority.find(query).select("-__v -isDeleted").lean();
  }
}

module.exports = CasePriorityQuery