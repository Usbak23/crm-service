const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const provinceSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  country: {
    type: Schema.Types.ObjectId,
    ref: "Country",
    required: true,
  },
  isDeleted: {
    type: Boolean,
    required: true,
    default: false,
  },
});

provinceSchema.plugin(idValidator);

mongoose.model("Province", provinceSchema);

const Province = mongoose.model("Province");

const ProvinceQuery = {
  findAll: async (opts = {}) => {
    let query = {};
    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }
    if (opts.country) {
      query.country = opts.country;
    }
    return await Province.find(query).select("-__v -isDeleted").sort("name").lean();
  },
  findOne: async (params = {}) => {
    params.isDeleted = false;

    let province = await Province.findOne(params)
      .select("-__v -isDeleted -country")

    if (!province) {
      return;
    }

    return province;
  },
};

module.exports = ProvinceQuery;
