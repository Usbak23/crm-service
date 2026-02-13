const Comment = require("../models/comment")
const Task = require("../models/task")
const Opportunity = require("../models/opportunity")
const Module = { Task, Opportunity }
const mongoose = require("mongoose")

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");
const errorMessage = require("../errorMessage");
const { getUserList, broadcastMessage } = require("../helpers/getDataFromMainApp");
const moment = require("moment");

const commentController = {
  validateInput: async (req, res, next) => {
    try {
      const { message, type, module, parentId } = req.body;
      if (!message) {
        return createResponse(res, 400, { message: errorMessage.fieldsRequired(['message']) });
      }
      if (!type) {
        return createResponse(res, 400, { message: errorMessage.fieldsRequired(['type']) });
      }
      if (!module) {
        return createResponse(res, 400, { message: errorMessage.fieldsRequired(['module']) });
      }

      const parent = await Module[type].findOne({_id: module})
      if (!parent) {
        return createResponse(res, 400, { message:  errorMessage.moduleNotFound });
      }

      if (parent.organization.toString() !== res.locals.user.organization.toString()) {
        return createResponse(res, 400, { message: errorMessage.notOrganization });
      }
      
      if (parentId && !parentId !== "") {
        const parentComment = await Comment.findById(parentId)
        if (!parentComment) {
          return createResponse(res, 400, { message: errorMessage.moduleNotFound });
        }
      }

      next();
    } catch (error) {
      createResponse(res, 500, { error: error.message });
    }
  },

  validateQuery : async (req, res, next) => {
    try {
      const { type, module } = req.query;
      if (!type) {
        return createResponse(res, 400, { message: errorMessage.fieldsRequired(['type']) });
      }
      if (!module) {
        return createResponse(res, 400, { message: errorMessage.fieldsRequired(['module']) });
      }

      const parent = await Module[type].findOne({_id: module})
      if (!parent) {
        return createResponse(res, 400, { message:  errorMessage.moduleNotFound });
      }

      if (parent.organization.toString() !== res.locals.user.organization.toString()) {
        return createResponse(res, 400, { message: errorMessage.notOrganization });
      }

      next();
    } catch (error) {
      createResponse(res, 500, { error: error.message });
    }
  },

  create: async (req, res, next) => {
    try {
      let { message, type, module, parentId, mentions } = req.body;

      let uniqueMentions = []
      if (mentions) {
        uniqueMentions.push(...new Set(mentions))
      } else {
        mentions = []
      }

      uniqueMentions = uniqueMentions.map(mention => mongoose.Types.ObjectId(mention))

      const comment = await Comment.create({
        message,
        type,
        module,
        parentId: parentId && parentId !== "" ? parentId : undefined,
        createdBy: res.locals.user._id,
        createdDate: new Date(),
        mentions: uniqueMentions || [],
        readBy: [res.locals.user._id]
      });
      
      let parent
      if (parentId && parentId !== "") {
        parent = await Comment.update({
          _id: parentId,
          query: { $push: { replies: comment._id } }
        });
      }

      const data = await Module[type].findOne({_id: module})
      console.log(data)
      const creators = [type === 'Task' ? data.createdBy.toString() : data.owner.toString()]
      const reply = []
      if (data.assignedTo) {
        creators.push(data.assignedTo.toString())
      }

      if (parent) {
        reply.push(parent.createdBy.toString())
      }

      const users = await getUserList({
        userIds: [
          ...new Set([
            ...creators,
            ...reply,
            ...mentions,
        ])
        ]
      });

      res.notif = {
        module: data,
        users: {
          mentions: users && users.response ? users.response.filter(user => mentions.includes(user._id)) : [],
          reply: users && users.response ? users.response.filter(user => reply.includes(user._id)) : [],
          comment: users && users.response ? users.response.filter(user => creators.includes(user._id)) : [],
        },
        type
      }

      res.response = comment
      await broadcastMessage({
        module: type,
        id: module,
        message: { message: 'update' },
      });
      
      next()
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  findAll: async (req, res) => {
    try {
      const { type, module } = req.query;
      const comments = await Comment.findAll({ type, module });
      const allUserIds = []
      for (const coment of comments) {
        allUserIds.push(coment.createdBy.toString())
        if (coment.replies.length > 0) {
          for (const reply of coment.replies) {
            allUserIds.push(reply.createdBy.toString())
          }
        } 
      }
      
      const userIds = [...new Set(allUserIds)];
      let getUsers = await getUserList({
        userIds
      });
      let users = getUsers.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});
      createResponse(res, 200, { response: comments.map((item) => {
        item.createdBy = users[item.createdBy];
        item.replies = item.replies.map((reply) => {
          reply.createdBy = users[reply.createdBy];
          
          if (moment(reply.createdDate).isAfter(moment('2023-01-25')) && item.readBy) {
            reply.isNew = !reply.readBy.map(x => x.toString()).includes(res.locals.user._id.toString())
          } else {
            reply.isNew = false
          }

          delete reply.readBy
          return reply;
        })

        if (moment(item.createdDate).isAfter(moment('2023-01-25')) && item.readBy) {
          item.isNew = !item.readBy.map(x => x.toString()).includes(res.locals.user._id.toString())
        } else {
          item.isNew = false
        }

        delete item.readBy
        return item
      }) });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  delete: async (req, res) => {
    try {
      const { commentId } = req.params;
      const comment = await Comment.findById(commentId);
      if (!comment) {
        return createResponse(res, 400, { message: errorMessage.moduleNotFound });
      }
      if (comment.createdBy.toString() !== res.locals.user._id.toString()) {
        return createResponse(res, 400, { message: errorMessage.notAuthorized });
      }
      await Comment.delete(commentId);

      await broadcastMessage({
        module: comment.type,
        id: comment.module,
        message: { message: 'update' },
      });

      createResponse(res, 200, { response: {_id: comment._id} });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  updateReadBy: async (req, res) => {
    try {
      const { commentIds } = req.body;
      // let parsedIds = JSON.parse(commentIds);
      // parsedIds = parsedIds.map(id => mongoose.Types.ObjectId(id))
      const updated = await Comment.updateMany({
        query: { _id: { $in: commentIds } },
        update: { $push: { readBy: res.locals.user._id } }
      });

      createResponse(res, 200, { response: updated });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  }
}

module.exports = commentController