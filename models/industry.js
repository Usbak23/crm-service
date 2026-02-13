const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const industrySchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  isDeleted: {
    type: Boolean,
    required: true,
    default: false
  }
}, { collection: 'industries'});

industrySchema.plugin(idValidator);

mongoose.model("Industry", industrySchema);

const Industry = mongoose.model("Industry")

const IndustryQuery = {

  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false
    };
    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }

    return await Industry.find(query).select("-__v -isDeleted").lean();
  }
}

module.exports = IndustryQuery
