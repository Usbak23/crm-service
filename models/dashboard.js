const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const dashboardSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    organization: Schema.Types.ObjectId,
    description: String,
    updatedDate: {
      type: Date,
    },
  },
  {
    collection: "dashboards",
    timestamps: false,
  }
);

dashboardSchema.plugin(idValidator);

mongoose.model("Dashboard", dashboardSchema);

const Dashboard = mongoose.model("Dashboard");

const DashboardQuery = {
  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false,
    };

    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }

    return await Dashboard.find(query).select("-__v").lean();
  },

  findOne: async (params = {}) => {
    let query = { ...params };
    let dashboard = await Dashboard.findOne(query).select("-__v ").lean();
    if (!dashboard) {
      return;
    }

    return dashboard;
  },

  update: async (id, params = {}) => {
    let dashboard = await Dashboard.findById(id);

    if (!dashboard) {
      return;
    }

    dashboard.set(params);
    return await dashboard.save();
  },

  updateUpsert: async (params = {}) => {
    const data = {
      ...params,
      updatedDate: new Date(),
    }

    return await Dashboard.findOneAndUpdate(params, data, { upsert: true });
  },
};

module.exports = DashboardQuery;
