const Area = require("../models/area");
const Group = require("../models/group");

const { createResponse } = require("../helpers/httpResponse");
const ObjectId = require("mongoose").Types.ObjectId;
const { getUserList } = require("../helpers/getDataFromMainApp");

const errorMessage = require("../errorMessage");

const {
  checkRelatedToArea,
} = require("../helpers/checkRelatedToAreaAndSector");

const checkExistingName = require("../helpers/checkExistingName");

const areaController = {
  list: async (req, res) => {
    try {
      let fieldsToSort = ["name", "-name", "createdDate", "-createdDate"];

      if (req.query.sortBy && !fieldsToSort.includes(req.query.sortBy)) {
        createResponse(res, 400, {
          message: errorMessage.fieldsToSort(fieldsToSort),
        });
        return;
      }

      let areas = await Area.search({
        search: req.query.search,
        page: req.query.page ? req.query.page : 1,
        limit: req.query.limit ? req.query.limit : 10,
        sortBy: req.query.sortBy,
        organization: res.locals.user.organization,
      });

      let userIds = areas.docs.map((x) => x.createdBy);
      let getUsers = await getUserList({
        userIds: userIds,
      });
      let creators = getUsers.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      areas.docs = areas.docs.map((x) => {
        return {
          _id: x._id,
          name: x.name,
          description: x.description || null,
          createdBy: creators[x.createdBy],
        };
      });

      createResponse(res, 200, { response: areas });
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
      req.query.organization = res.locals.user.organization;
      let areas = await Area.findAll(req.query);
      for (const area of areas) {
        area.sectors = area.sectors[0].hasOwnProperty("_id")
          ? area.sectors
          : [];
      }

      createResponse(res, 200, { response: areas });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  getById: async (req, res) => {
    try {
      if (!ObjectId.isValid(req.params.areaId)) {
        createResponse(res, 400);
        return;
      }

      let area = await Area.findOne({
        _id: req.params.areaId,
        organization: res.locals.user.organization,
      });

      if (!area) {
        createResponse(res, 404, { message: errorMessage.areaNotFound });
        return;
      }

      let userIds = [area.createdBy, area.updatedBy];
      let getUsers = await getUserList({
        userIds: userIds,
      });
      let users = getUsers.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      area.createdBy = users[area.createdBy];
      area.updatedBy = users[area.updatedBy];

      createResponse(res, 200, { response: area });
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

      if (req.route.path === "/area/create") {
        if (checkFieldsRequired.length < fieldsRequired.length) {
          createResponse(res, 400, {
            message: errorMessage.fieldsRequired(fieldsRequired),
          });
          return;
        }

        const isAlreadyExist = await checkExistingName(
          "Area",
          req.body.name,
          res.locals.user.organization
        );

        if (isAlreadyExist) {
          createResponse(res, 409, { message: errorMessage.nameAlreadyExist });
          return;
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
        organization: res.locals.user.organization,
      };

      Object.keys(req.body).forEach((x) => {
        dataToCreate[x] = req.body[x];
      });

      let area = await Area.create(dataToCreate);

      // const groups = await Group.findAll({
      //   organization: res.locals.user.organization,
      //   allArea: true,
      // });

      // if (groups.length > 0) {
      //   for (const group of groups) {
      //     group.area.areas.push(area._id);
      //     group.sector.allSector.push({
      //       allSector: true,
      //       area: area._id,
      //     });
      //     await Group.update(group._id, {
      //       "area.areas": group.area.areas,
      //       "sector.allSector": group.sector.allSector,
      //     });
      //   }
      // }

      createResponse(res, 200, { response: { _id: area._id } });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  update: async (req, res) => {
    try {
      let area = await Area.findOne({
        _id: req.params.areaId || req.body.areaId,
      });

      if (!area) {
        createResponse(res, 404, {
          message: errorMessage.areaNotFound,
        });
        return;
      }

      let update = {};

      for (const bodyKey of Object.keys(req.body)) {
        if (req.body[bodyKey] !== area[bodyKey]) {
          if (bodyKey == "name") {
            const isAlreadyExist = await checkExistingName(
              "Area",
              req.body.name,
              res.locals.user.organization
            );

            if (isAlreadyExist) {
              createResponse(res, 409, {
                message: errorMessage.nameAlreadyExist,
              });
              return;
            }
          }
          update[bodyKey] = req.body[bodyKey];
        }
      }

      if (req.route.path === `/area/delete/:areaId` && !area.isDeleted) {
        let isRelatedTo = await checkRelatedToArea(
          area._id,
          res.locals.user.organization
        );

        if (isRelatedTo) {
          createResponse(res, 403, {
            message: errorMessage.cantDeleteSectorOrArea,
          });
          return;
        }
        update.isDeleted = true;
      }

      if (Object.keys(update).length > 0) {
        update.updatedBy = res.locals.user._id;
        update.organization = res.locals.user.organization;
        area = await Area.update(area._id, update);
      }

      if (req.route.path === `/area/delete/:areaId`) {
        createResponse(res, 200);
        return;
      }
      createResponse(res, 200, { response: { _id: area._id } });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
};

module.exports = areaController;
