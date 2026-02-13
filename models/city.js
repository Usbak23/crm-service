const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const citySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    province: {
      type: Schema.Types.ObjectId,
      ref: "Province",
      required: true,
    },
    isDeleted: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  { collection: "cities" }
);

citySchema.plugin(idValidator);

mongoose.model("City", citySchema);

const City = mongoose.model("City");

const CityQuery = {
  findAll: async (opts = {}) => {
    let query = {};
    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }
    if (opts.province) {
      query.province = opts.province;
    }
    return await City.find(query).select("-__v -isDeleted").sort("name").lean();
  },
  findOne: async (params = {}) => {
    params.isDeleted = false;

    let city = await City.findOne(params)
      .select("-__v -isDeleted -province")

    if (!city) {
      return;
    }

    return city;
  },
};

module.exports = CityQuery;
