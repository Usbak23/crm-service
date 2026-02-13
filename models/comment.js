const mongoose = require("mongoose");
const { Schema } = mongoose;
const idValidator = require("mongoose-id-validator");

const commentSchema = new Schema(
  {
    message: String,
    isDeleted: {
      type: Boolean,
      required: true,
      default: false,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    type: {
      type: String,
      enum: ["Task", "Opportunity"],
      required: true,
    },
    module: {
      type: Schema.Types.ObjectId,
      refPath: "type",
      required: true,
    },
    parentId: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
    },
    mentions: [
      {
        type: Schema.Types.ObjectId
      },
    ],
    replies: [
      {
        type: Schema.Types.ObjectId,
        ref: "Comment",
      }
    ],
    readBy: [
      {
        type: Schema.Types.ObjectId
      }
    ]
  },
  { collection: "comments", timestamps: { updatedAt: "updatedDate", createdAt: "createdDate" } }
);

commentSchema.plugin(idValidator);

mongoose.model("Comment", commentSchema);

const Comment = mongoose.model("Comment");

const CommentQuery = {
  create: async (opts = {}) => {
    const comment = new Comment(opts);
    await comment.save();
    return comment;
  },

  update: async (opts = {}) => {
    return await Comment.findByIdAndUpdate(mongoose.Types.ObjectId(opts._id), opts.query, { new: true });
  },

  findById: async (id) => {
    return await Comment.findById(id);
  },

  findAll: async (opts = {}) => {
    let query = {
      isDeleted: false,
      parentId: { $exists: false },
    };

    if (opts.type) {
      query.type = opts.type;
    }

    if (opts.module) {
      query.module = opts.module;
    }

    return await Comment.find(query).populate({
      path: "replies",
      match: { isDeleted: false },
    }).sort([['createdDate', -1]]).lean();
  },

  delete: async (id) => {
    return await Comment.findByIdAndUpdate(id, { isDeleted: true }, { new: true });
  },

  updateMany: async (opts = {}) => {
    return await Comment.updateMany(opts.query, opts.update);
  }
}

module.exports = CommentQuery;