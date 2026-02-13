const Sector = require("../models/sector");
const Area = require("../models/area");
const Group = require("../models/group");

const { createResponse } = require("../helpers/httpResponse");
const ObjectId = require("mongoose").Types.ObjectId;
const { getUserData, getUserList } = require("../helpers/getDataFromMainApp");

const errorMessage = require("../errorMessage");

const checkExistingName = require("../helpers/checkExistingName");

const {
  checkRelatedToSector,
} = require("../helpers/checkRelatedToAreaAndSector");

const sectorController = {
  list: async (req, res) => {
    try {
      let fieldsToSort = ["name", "-name", "createdDate", "-createdDate"];

      if (req.query.sortBy && !fieldsToSort.includes(req.query.sortBy)) {
        createResponse(res, 400, {
          message: errorMessage.fieldsToSort(fieldsToSort),
        });
        return;
      }

      let sectors = await Sector.search({
        area: req.query.area,
        search: req.query.search,
        page: req.query.page ? req.query.page : 1,
        limit: req.query.limit ? req.query.limit : 10,
        sortBy: req.query.sortBy,
        organization: res.locals.user.organization,
      });

      let userIds = sectors.docs.map((x) => x.createdBy);
      let getUsers = await getUserList({
        userIds: userIds,
      });
      let creators = getUsers.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      sectors.docs = sectors.docs.map((x) => {
        return {
          _id: x._id,
          name: x.name,
          description: x.description || null,
          area: x.area,
          createdBy: creators[x.createdBy],
        };
      });

      createResponse(res, 200, { response: sectors });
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
      let sectors = await Sector.findAll(req.query);
      createResponse(res, 200, { response: sectors });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  getById: async (req, res) => {
    try {
      if (!ObjectId.isValid(req.params.sectorId)) {
        createResponse(res, 400);
        return;
      }

      let sector = await Sector.findOne({
        _id: req.params.sectorId,
        organization: res.locals.user.organization,
      });

      if (!sector) {
        createResponse(res, 404, { message: errorMessage.sectorNotFound });
        return;
      }

      let userIds = [sector.createdBy, sector.updatedBy];
      let getUsers = await getUserList({
        userIds: userIds,
      });
      let users = getUsers.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      sector.createdBy = users[sector.createdBy];
      sector.updatedBy = users[sector.updatedBy];

      createResponse(res, 200, { response: sector });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  validateInput: async (req, res, next) => {
    try {
      //required field
      let fieldsRequired = ["name", "area"];
      let checkFieldsRequired = Object.keys(req.body).filter((x) =>
        fieldsRequired.includes(x)
      );

      if (
        req.route.path === "/sector/create" &&
        checkFieldsRequired.length < fieldsRequired.length
      ) {
        createResponse(res, 400, {
          message: errorMessage.fieldsRequired(fieldsRequired),
        });
        return;
      }

      if (req.route.path === "/sector/create") {
        // const isAlreadyExist = await checkExistingName(
        //   "Sector",
        //   req.body.name,
        //   res.locals.user.organization
        // );
        const isAlreadyExist = await Sector.findAll({
          name: req.body.name,
          area: req.body.area,
          organization: res.locals.user.organization,
        });

        if (isAlreadyExist.length !== 0) {
          createResponse(res, 409, { message: errorMessage.nameAlreadyExist });
          return;
        }
      }

      //check area
      const area = await Area.findOne({
        _id: req.body.area,
      });

      if (req.body.area && !area) {
        createResponse(res, 404, { message: errorMessage.areaNotFound });
        return;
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

      let sector = await Sector.create(dataToCreate);

      // const groups = await Group.findAll({
      //   organization: res.locals.user.organization,
      //   area: req.body.area,
      //   allSector: true,
      // });

      // if (groups.length > 0) {
      //   for (const group of groups) {
      //     group.sector.sectors.push(sector._id);
      //     await Group.update(group._id, {
      //       "sector.sectors": group.sector.sectors,
      //     });
      //   }
      // }

      createResponse(res, 200, { response: { _id: sector._id } });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  update: async (req, res) => {
    try {
      let sector = await Sector.findOne({
        _id: req.params.sectorId || req.body.sectorId,
      });

      if (!sector) {
        createResponse(res, 404, {
          message: errorMessage.sectorNotFound,
        });
        return;
      }

      let update = {};

      Object.keys(req.body).forEach((x) => {
        if (req.body[x] !== sector[x]) {
          update[x] = req.body[x];
        }
      });

      if (req.route.path === `/sector/delete/:sectorId` && !sector.isDeleted) {
        let isRelatedTo = await checkRelatedToSector(
          sector._id,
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
        sector = await Sector.update(sector._id, update);
      }

      if (req.route.path === `/sector/delete/:sectorId`) {
        createResponse(res, 200);
        return;
      }
      createResponse(res, 200, { response: { _id: sector._id } });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
};

module.exports = sectorController;
