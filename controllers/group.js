const Group = require("../models/group");
const Area = require("../models/area")
const Sector = require("../models/sector")

const { createResponse } = require("../helpers/httpResponse");
const ObjectId = require("mongoose").Types.ObjectId;
const { getUserList } = require("../helpers/getDataFromMainApp");

const errorMessage = require("../errorMessage")

const checkExistingName = require("../helpers/checkExistingName")

const groupController = {
  list: async (req, res) => {
    try {
      let fieldsToSort = ["name", "-name", "createdDate", "-createdDate"];

      if (req.query.sortBy && !fieldsToSort.includes(req.query.sortBy)) {
        createResponse(res, 400, {
          message: errorMessage.fieldsToSort(fieldsToSort),
        });
        return;
      }

      let groups = await Group.search({
        createdBy: req.query.createdBy,
        search: req.query.search,
        page: req.query.page ? req.query.page : 1,
        limit: req.query.limit ? req.query.limit : 10,
        sortBy: req.query.sortBy,
        area : req.query.area,
        sector : req.query.sector,
        organization : res.locals.user.organization
      });

      
      let userIds = groups.docs.map((x) => x.createdBy);
      let getUsers = await getUserList({
        userIds: userIds,
      });
      let creators = getUsers.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      groups.docs = groups.docs.map((x) => {
        return {
          _id: x._id,
          name: x.name,
          area: x.area,
          sector: x.sector,
          createdBy: creators[x.createdBy],
        };
      });

      createResponse(res, 200, { response: groups });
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
      let groups = await Group.findAll(req.query);
      createResponse(res, 200, { response: groups });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  getById: async (req, res) => {
    try {
      if (!ObjectId.isValid(req.params.groupId)) {
        createResponse(res, 400);
        return;
      }

      let group = await Group.findOne({
        _id: req.params.groupId,
        organization : res.locals.user.organization
      });

      if (!group) {
        createResponse(res, 404, { message: errorMessage.groupNotFound });
        return;
      }

      let userIds = [group.createdBy, group.updatedBy];
      let getUsers = await getUserList({
        userIds: userIds,
      });
      let users = getUsers.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      group.createdBy = users[group.createdBy];
      group.updatedBy = users[group.updatedBy];

      createResponse(res, 200, { response: group });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  validateInput: async (req, res, next) => {
    try {
      //required field
      let fieldsRequired = ["name", "areas", "sectors"];
      let checkFieldsRequired = Object.keys(req.body).filter((x) =>
        fieldsRequired.includes(x) && req.body[x].length > 0
      );

      if (
        req.route.path === "/group/create" &&
        checkFieldsRequired.length < fieldsRequired.length
      ) {
        createResponse(res, 400, {
          message: errorMessage.fieldsRequired(fieldsRequired),
        });
        return;
      }

      if (req.route.path === "/group/create") {
        const isAlreadyExist = await checkExistingName("Group", req.body.name, res.locals.user.organization)
  
        if (isAlreadyExist){
            createResponse(res, 409, { message : errorMessage.nameAlreadyExist})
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

      const storedAreas = await Area.findAll({
        organization : res.locals.user.organization
      });

      for (const x of Object.keys(req.body)) {
        if(x == "areas"){
          dataToCreate["area"] = {
            allArea : (req.body.areas).length == storedAreas.length ? true : false,
            areas : req.body.areas
          }

          dataToCreate["sector"] = {
            allSector : [],
            sectors : req.body.sectors
          }

          for (const requestedArea of req.body.areas) {
            const area = storedAreas.find(x => x._id == requestedArea)
            if(!area) throw Error("Area Not found")

            let sectorObject = {
              area: area._id,
              allSector : true
            }

            for (const sector of area.sectors) {
                let findSector = (req.body.sectors).find( x => x == sector._id)
                if(!findSector){
                  sectorObject.allSector = false
                }
            }

            dataToCreate.sector.allSector.push(sectorObject)
          }
        }else if(x != "sectors"){
          dataToCreate[x] = req.body[x];
        }
      }
      let group = await Group.create(dataToCreate);

      createResponse(res, 200, { response: { _id: group._id } });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  update: async (req, res) => {
    try {
      let group = await Group.findOne({
        _id: req.params.groupId || req.body.groupId,
      });

      if (!group) {
        createResponse(res, 404, {
          message: errorMessage.groupNotFound,
        });
        return;
      }

      const storedAreas = await Area.findAll({
        organization : res.locals.user.organization
      });

      let update = {};

      for (const x of Object.keys(req.body)) {
        if(x == "areas"){
          update["area"] = {
            allArea : (req.body.areas).length == storedAreas.length ? true : false,
            areas : req.body.areas
          }

          update["sector"] = {
            allSector : [],
            sectors : req.body.sectors
          }

          for (const requestedArea of req.body.areas) {
            const area = storedAreas.find(x => x._id == requestedArea)
            if(!area) throw Error("Area Not found")

            let sectorObject = {
              area: area._id,
              allSector : true
            }

            for (const sector of area.sectors) {
                let findSector = (req.body.sectors).find( x => x == sector._id)
                if(!findSector){
                  sectorObject.allSector = false
                }
            }

            update.sector.allSector.push(sectorObject)
          }
        }else if(x != "sectors"){
          if (req.body[x] !== group[x]) {
            update[x] = req.body[x];
          }
        }
      }

      if (req.route.path === `/group/delete/:groupId` && !group.isDeleted) {
        update.isDeleted = true;
      }

      if (Object.keys(update).length > 0) {
        update.updatedBy = res.locals.user._id;
        update.organization = res.locals.user.organization

        group = await Group.update(group._id, update);
      }

      if (req.route.path === `/group/delete/:groupId`) {
        createResponse(res, 200);
        return;
      }
      createResponse(res, 200, { response: { _id: group._id } });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
};

module.exports = groupController;
