const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const mongoosePaginate = require("mongoose-paginate-v2");
const moment = require("moment");

const taskSchema = new Schema(
  {
    type: {
      type: String,
      enum: ["Lead", "Account", "Contact", "Opportunity", "Case"],
      required: true,
    },
    module: {
      type: Schema.Types.ObjectId,
      refPath: "type",
      required: true,
    },
    assignedTo: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    dueDate: Date,
    subject: {
      type: String,
      index: {
        collation: { locale: "en", strength: 2 },
      },
      default: "-",
    },
    description: {
      type: String,
      default: "-",
    },
    status: {
      type: String,
      enum: ["open", "complete"],
      default: "open",
    },
    createdDate: {
      type: Date,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
    },
    organization: {
      type: Schema.Types.ObjectId,
    },
    updatedDate: {
      type: Date,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
    },
    isDeleted: {
      type: Boolean,
      required: true,
      default: false,
    },
    comment: String,
    areas: [
      {
        type: Schema.Types.ObjectId,
        ref: "Area",
      },
    ],
    sectors: [
      {
        type: Schema.Types.ObjectId,
        ref: "Sector",
      },
    ],
  },
  { timestamps: { updatedAt: "updatedDate", createdAt: "createdDate" } }
);

taskSchema.index({
  organization: 1,
  status: 1,
  dueDate: -1,
  assignedTo: 1,
  subject: 1,
});
taskSchema.plugin(idValidator);
taskSchema.plugin(aggregatePaginate);
taskSchema.plugin(mongoosePaginate);

mongoose.model("Task", taskSchema);

const Task = mongoose.model("Task");

const TaskQuery = {
  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false,
    };

    if (opts.name) {
      query.name = { $regex: opts.name, $options: "i" };
    }

    if (opts.type) {
      query.type = opts.type;
    }

    if (opts.module) {
      query.module = opts.module;
    }

    if (opts._id) {
      query._id = opts._id;
    }

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    if (opts.areas) {
      query.areas = { $in: opts.areas };
    }

    if (opts.ownData) {
      if (!opts.areas) {
        query.createdBy = new mongoose.Types.ObjectId(opts.ownData);
      }
    }

    return await Task.find(query).select("-__v -isDeleted").lean();
  },

  findAllWithRelation: async (opts = {}) => {
    let query = {
      isDeleted: false,
    };

    if (opts.search) {
      query.subject = { $regex: opts.search, $options: "i" };
    }

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    if (opts.areas) {
      query.areas = { $in: opts.areas };
    }

    if (opts.ownData) {
      if (!opts.areas) {
        query.createdBy = new mongoose.Types.ObjectId(opts.ownData);
      }
    }

    if (opts.dueDate) {
      query.dueDate = {
        $gte: moment(opts.dueDate).startOf('day').toDate(),
        $lte: moment(opts.dueDate).endOf('day').toDate()
      }
    }

    if (opts.assignedTo) {
      query.assignedTo = { $in: opts.assignedTo.map(item => {
        return new mongoose.Types.ObjectId(item)
      }) };
    }

    if (opts.filter === 'today') {
      query.dueDate = {
        $gte: moment().startOf('day').toDate(),
        $lte: moment().endOf('day').toDate(),
      }
    } else if (opts.filter === 'myTask') {
      query.assignedTo = opts.ownData;
    }

    const sort = []
    if (opts.sortBy) {
      if (opts.sortBy.charAt(0) === '-') {
        sort.push([opts.sortBy.replace('-', ''), -1])
      } else {
        sort.push([opts.sortBy, 1])
      }
    }

    return await Task.find(query)
      .populate({ path: "module", select: "name subject" })
      .sort(sort)
      .select("-__v -isDeleted")
      .lean();
  },

  findOne: async (params = {}) => {
    let query = {
      ...params,
      isDeleted: false,
    };
    let task = await Task.findOne(query)
      .populate({ path: "module", select: "name subject" })
      .select("-__v -isDeleted")
      .lean();
    if (!task) {
      return;
    }

    return task;
  },

  create: async (params = {}) => {
    return await Task.create(params);
  },

  update: async (id, params = {}) => {
    let task = await Task.findById(id).populate("module");

    if (!task) {
      return;
    }

    task.set(params);
    return await task.save();
  },

  createMany: async (tasks) => {
    let newTasks = tasks.map((x) => {
      return new Task(x);
    });

    newTasks = await Task.insertMany(newTasks);

    return newTasks;
  },

  search: async (opts = {}) => {
    let search = typeof opts.search === "string" ? opts.search : "";

    search = new RegExp(search, "i");

    let paginateOptions = {
      page: opts.page ? opts.page : 1,
      limit: opts.limit ? (opts.limit > 50 ? 50 : opts.limit) : 10,
      sort: opts.sortBy || "-createdDate",
      populate: { path: "module", select: "name subject" },
      select: "-createdBy -createdDate -updatedBy -updatedDate -isDeleted -__v",
      lean: true,
      collation: { locale: "en" },
    };

    let query = {
      isDeleted: false,
    };

    if (opts.status) {
      query.status = opts.status;
    }

    if (opts.areas) {
      query.areas = { $in: opts.areas };
    }

    if (opts.ownData) {
      if (!opts.areas) {
        query.owner = opts.ownData;
      }
    }

    if (opts.assignedTo) {
      query.assignedTo = { $in: opts.assignedTo.map(item => {
        return new mongoose.Types.ObjectId(item)
      }) };
    }

    if (opts.organization) {
      query.organization = new mongoose.Types.ObjectId(opts.organization);
    }

    if (opts.dueDate) {
      query.dueDate = { 
        $gte: moment(opts.dueDate).startOf('day').toDate(),
        $lte: moment(opts.dueDate).endOf('day').toDate(),
      };
    }

    if (opts.filter === 'today') {
      query.dueDate = {
        $gte: moment().startOf('day').toDate(),
        $lte: moment().endOf('day').toDate(),
      }
    } else if (opts.filter === 'myTask') {
      query.assignedTo = new mongoose.Types.ObjectId(opts.userId);
    }

    const tasks = await Task.paginate(
      {
        $and: [
          query,
          {
            $or: [{ subject: search }],
          },
        ],
      },
      paginateOptions
    );

    return tasks;
  },

  countDocuments: async (filter = {}) => {
    let numberOfDocuments = await Task.countDocuments({
      ...filter,
      isDeleted: false,
    });
    return numberOfDocuments;
  },
};

module.exports = TaskQuery;
