const Role = require("../models/role");

const { createResponse } = require("../helpers/httpResponse");
const ObjectId = require("mongoose").Types.ObjectId;
const { getUserData, getUserList } = require("../helpers/getDataFromMainApp");

const errorMessage = require("../errorMessage")

const checkExistingName = require("../helpers/checkExistingName")

const roleController = {
    list: async (req, res) => {
        try {
          let fieldsToSort = ["name", "-name", "createdDate", "-createdDate"];
    
          if (req.query.sortBy && !fieldsToSort.includes(req.query.sortBy)) {
            createResponse(res, 400, {
              message: errorMessage.fieldsToSort(fieldsToSort),
            });
            return;
          }
    
          let roles = await Role.search({
            createdBy: req.query.createdBy,
            search: req.query.search,
            page: req.query.page ? req.query.page : 1,
            limit: req.query.limit ? req.query.limit : 10,
            sortBy: req.query.sortBy,
            organization : res.locals.user.organization
          });
    
          let userIds = roles.docs.map((x) => x.createdBy);
          let getUsers = await getUserList({
            userIds: userIds,
          });
          let creators = getUsers.response.reduce((acc, val) => {
            return { ...acc, [val._id]: val };
          }, {});
    
          roles.docs = roles.docs.map((x) => {
            return {
              _id: x._id,
              name: x.name,
              appAccess: x.appAccess,
              accessMenus: x.accessMenus,
              createdBy: creators[x.createdBy],
            };
          });
    
          createResponse(res, 200, { response: roles });
        } catch (error) {
          if (error.response && error.response.status === 404) {
            createResponse(res, error.response.data.code, {
              message: { id: error.response.data.message },
            });
            return;
          }
          createResponse(res, 500, { error: error });
        }
      },
    
      findAll: async (req, res) => {
        try {
          req.query.organization = res.locals.user.organization
          let roles = await Role.findAll(req.query);
          createResponse(res, 200, { response: roles });
        } catch (error) {
          createResponse(res, 500, { error: error });
        }
      },
    
      getById: async (req, res) => {
        try {
          if (!ObjectId.isValid(req.params.roleId)) {
            createResponse(res, 400);
            return;
          }
    
          let role = await Role.findOne({
            _id: req.params.roleId,
            organization : res.locals.user.organization
          });
    
          if (!role) {
            createResponse(res, 404, { message: errorMessage.roleNotFound });
            return;
          }
    
          let userIds = [role.createdBy, role.updatedBy];
          let getUsers = await getUserList({
            userIds: userIds,
          });
          let users = getUsers.response.reduce((acc, val) => {
            return { ...acc, [val._id]: val };
          }, {});
    
          role.createdBy = users[role.createdBy];
          role.updatedBy = users[role.updatedBy];
    
          createResponse(res, 200, { response: role });
        } catch (error) {
          createResponse(res, 500, { error: error });
        }
      },
    
      validateInput: async (req, res, next) => {
        try {
          //required field
          let fieldsRequired = ["name"];
          let checkFieldsRequired = Object.keys(req.body).filter((x) =>
            fieldsRequired.includes(x)
          );
    
          if (
            req.route.path === "/role/create" &&
            checkFieldsRequired.length < fieldsRequired.length
          ) {
            createResponse(res, 400, {
              message: errorMessage.fieldsRequired(fieldsRequired),
            });
            return;
          }
          
          if (req.route.path === "/role/create") {
            const isAlreadyExist = await checkExistingName("Role", 
              req.body.name, res.locals.user.organization)
  
            if (isAlreadyExist) {
              createResponse(res, 409, { message: errorMessage.nameAlreadyExist })
              return
            }
          }

          next();
        } catch (error) {
          if (error.response && error.response.status === 404) {
            createResponse(res, error.response.data.code, {
              message: { id: error.response.data.message },
            });
            return;
          }
          createResponse(res, 500, { error: error });
        }
      },
    
      create: async (req, res) => {
        try {
          let dataToCreate = {
            createdBy: res.locals.user._id,
            updatedBy: res.locals.user._id,
            organization : res.locals.user.organization,

          };
    
          Object.keys(req.body).forEach((x) => {
            dataToCreate[x] = req.body[x];
          });
    
          let role = await Role.create(dataToCreate);
    
          createResponse(res, 200, { response: { _id: role._id } });
        } catch (error) {
          createResponse(res, 500, { error: error });
        }
      },
    
      update: async (req, res) => {
        try {
          let role = await Role.findOne({
            _id: req.params.roleId || req.body.roleId,
          });
    
          if (!role) {
            createResponse(res, 404, {
              message: errorMessage.roleNotFound,
            });
            return;
          }
    
          let update = {};
    
          Object.keys(req.body).forEach((x) => {
            if (req.body[x] !== role[x]) {
              update[x] = req.body[x];
            }
          });
    
          if (req.route.path === `/role/delete/:roleId` && !role.isDeleted) {
            update.isDeleted = true;
          }
    
          if (Object.keys(update).length > 0) {
            update.updatedBy = res.locals.user._id;
            update.organization = res.locals.user.organization
            role = await Role.update(role._id, update);
          }
    
          if (req.route.path === `/role/delete/:roleId`) {
            createResponse(res, 200);
            return;
          }
          createResponse(res, 200, { response: { _id: role._id } });
        } catch (error) {
          createResponse(res, 500, { error: error });
        }
      },
};

module.exports = roleController;
