const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const caseOriginSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  isDeleted: {
    type: Boolean,
    required: true,
    default: false
  }
}, { collection: 'case_origins'});

caseOriginSchema.plugin(idValidator);

mongoose.model("CaseOrigin", caseOriginSchema);

const CaseOrigin = mongoose.model("CaseOrigin")

const CaseOriginQuery = {
  findOne: async (params = {}) => {
    params.isDeleted = false;

    return await CaseOrigin.findOne(params).lean()
    
  },
  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false
    };
    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }

    return await CaseOrigin.find(query).select("-__v -isDeleted").lean();
  }
}

module.exports = CaseOriginQuery