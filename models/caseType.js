const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const caseTypeSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  isDeleted: {
    type: Boolean,
    required: true,
    default: false
  }
}, { collection: 'case_types'});

caseTypeSchema.plugin(idValidator);

mongoose.model("CaseType", caseTypeSchema);

const CaseType = mongoose.model("CaseType")

const CaseTypeQuery = {
  findOne: async (params = {}) => {
    params.isDeleted = false;

    return await CaseType.findOne(params).lean()
    
  },
  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false
    };
    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }

    return await CaseType.find(query).select("-__v -isDeleted").lean();
  }
}

module.exports = CaseTypeQuery