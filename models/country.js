const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const countrySchema = new Schema(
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
  { collection: "countries" }
);

countrySchema.plugin(idValidator);

mongoose.model("Country", countrySchema);

const Country = mongoose.model("Country");

const CountryQuery = {
  findAll: async (opts = {}) => {
    let query = {};
    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }

    return await Country.find(query).select("-__v -isDeleted").sort("name").lean();
  },
  findOne: async (params = {}) => {
    params.isDeleted = false;

    let country = await Country.findOne(params)
      .select("-__v -isDeleted")

    if (!country) {
      return;
    }

    return country;
  },
};

module.exports = CountryQuery;
