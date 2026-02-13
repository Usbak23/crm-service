const Task = require("../models/task");

const { createResponse } = require("../helpers/httpResponse");
const ObjectId = require("mongoose").Types.ObjectId;
const { getUserData, getUserList } = require("../helpers/getDataFromMainApp");

const {
  moduleType,
  getModule,
  getAllModule,
} = require("../helpers/getTaskModule");

const errorMessage = require("../errorMessage");

const {
  updateManyAreasAndSectorsForDelete,
  updateManyAreasAndSectorsForCreate,
} = require("../helpers/updateAreasAndSectors");
const console = require("console");

const taskController = {
  findAll: async (req, res) => {
    try {
      if (
        (req.query.type && !moduleType.includes(req.query.type)) ||
        (req.query.module && !ObjectId.isValid(req.query.module))
      ) {
        createResponse(res, 400);
        return;
      }

      req.query.ownData = res.locals.userAccess.find(
        (x) => x.name == "Read Own Data"
      )
        ? res.locals.user._id
        : undefined;
      req.query.areas = res.locals.userAccess.find(
        (x) => x.name == "Read Regional Data"
      )
        ? res.locals.areas
        : undefined;
      req.query.organization = res.locals.user.organization;
      let tasks = await Task.findAll(req.query);

      let assigneeIds = tasks.map((x) => x.assignedTo);
      let getAssignees = await getUserList({
        userIds: assigneeIds,
      });
      let assignees = getAssignees.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      tasks = tasks.map((x) => {
        return {
          _id: x._id,
          type: x.type,
          module: x.module,
          assignedTo: assignees[x.assignedTo],
          dueDate: x.dueDate ? x.dueDate : null,
          subject: x.subject ? x.subject : null,
          description: x.description ? x.description : null,
          status: x.status,
        };
      });
      createResponse(res, 200, { response: tasks });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  async findAllForKanbanView (req, res, next) {
    try {
      if (
        (req.query.type && !moduleType.includes(req.query.type)) ||
        (req.query.module && !ObjectId.isValid(req.query.module))
      ) {
        createResponse(res, 400);
        return;
      }

      req.query.ownData = res.locals.userAccess.find(
        (x) => x.name == "Read Own Data"
      )
        ? res.locals.user._id
        : undefined;
      req.query.areas = res.locals.userAccess.find(
        (x) => x.name == "Read Regional Data"
      )
        ? res.locals.areas
        : undefined;

      if (req.query.assignedTo) {
        if (!Array.isArray(req.query.assignedTo)) {
          req.query.assignedTo = req.query.assignedTo.split(",");
        } 
      }
      req.query.organization = res.locals.user.organization;

      req.query.filter = req.query.filter ? req.query.filter : "all";

      req.query.dueDate = req.query.dueDate ? req.query.dueDate : undefined;

      req.query.createdAt = req.query.createdAt ? req.query.createdAt : undefined;

      req.query.search = req.query.search ? req.query.search : undefined;

      req.query.sortBy = req.query.sortBy ? req.query.sortBy : '-createdDate';

      let tasks = await Task.findAllWithRelation(req.query);

      let assigneeIds = tasks.map((x) => x.assignedTo);
      let getAssignees = await getUserList({
        userIds: assigneeIds,
      });
      let assignees = getAssignees.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});
      
      tasks = tasks.map((x) => {
        return {
          _id: x._id,
          type: x.type,
          module: {
            _id: x.module._id,
            name: x.module.name || x.module.subject,
          },
          assignedTo: assignees[x.assignedTo],
          dueDate: x.dueDate ? x.dueDate : null,
          subject: x.subject ? x.subject : null,
          description: x.description ? x.description : null,
          createdDate: x.createdDate,
          status: x.status,
        };
      });

      const formated = { open: [], complete: [] }
      for (const task of tasks) {
        if (task.status === 'open') {
          formated.open.push(task)
        } else {
          formated.complete.push(task)
        }
      }
      createResponse(res, 200, { response: formated });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  getById: async (req, res) => {
    try {
      if (!ObjectId.isValid(req.params.taskId)) {
        createResponse(res, 400);
        return;
      }

      let task = await Task.findOne({
        _id: req.params.taskId,
      });

      if (!task) {
        createResponse(res, 404, { message: errorMessage.taskNotFound });
        return;
      }

      let userIds = [task.assignedTo, task.createdBy, task.updatedBy];
      let getUsers = await getUserList({
        userIds: userIds,
      });
      let users = getUsers.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      task.assignedTo = users[task.assignedTo];
      task.createdBy = users[task.createdBy];
      task.updatedBy = users[task.updatedBy];

      task.module = {
        _id: task.module._id,
        name: task.module.name || task.module.subject,
      };

      createResponse(res, 200, { response: task });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  validateInput: async (req, res, next) => {
    try {
      //required field
      let fieldsRequired = ["module", "type", "assignedTo"];
      let checkFieldsRequired = Object.keys(req.body).filter((x) =>
        fieldsRequired.includes(x)
      );

      if (
        req.route.path === "/create" &&
        checkFieldsRequired.length < fieldsRequired.length
      ) {
        createResponse(res, 400, {
          message: errorMessage.fieldsRequired(fieldsRequired),
        });
        return;
      }

      if (req.body.type && !moduleType.includes(req.body.type)) {
        createResponse(res, 400, {
          message: errorMessage.invalidType(moduleType),
        });
        return;
      }

      //validate input module
      let module;
      if (req.body.module && req.body.type) {
        module = await getModule(req.body.module, req.body.type);
      }

      if (req.body.module && !module) {
        createResponse(res, 400, { message: errorMessage.moduleNotFound });
        return;
      }

      //assignedTo check
      let assignedTo;
      if (req.body.assignedTo) {
        assignedTo = await getUserData({
          userId: req.body.assignedTo,
        });
      }

      if (assignedTo && assignedTo.code !== "200") {
        createResponse(res, 404, { message: errorMessage.assignedToNotFound });
        return;
      }

      if (req.body.status && !["open", "complete"].includes(req.body.status)) {
        createResponse(res, 400, { message: errorMessage.invalidStatus });
        return;
      }

      if (req.body.description && req.body.description.split(" ").length > 300) {
        createResponse(res, 400, { message: errorMessage.descriptionLength });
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

  create: async (req, res, next) => {
    try {
      let dataToCreate = {
        createdBy: res.locals.user._id,
        organization: res.locals.user.organization,
        updatedBy: res.locals.user._id,
        sectors: res.locals.sectors,
        areas: res.locals.areas,
      };

      Object.keys(req.body).forEach((x) => {
        dataToCreate[x] = req.body[x];
      });

      let task = await Task.create(dataToCreate);

      await updateManyAreasAndSectorsForCreate({
        sectors: task.sectors,
        areas: task.areas,
      });

      res.sender = {
        task: [task],
      };

      next();
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  update: async (req, res, next) => {
    try {
      let task = await Task.findOne({
        _id: req.params.taskId || req.body.taskId,
      });

      if (!ObjectId.isValid(req.params.taskId || req.body.taskId)) {
        createResponse(res, 400, {
          message: errorMessage.taskNotFound,
        });
        return;
      }

      let update = {};

      Object.keys(req.body).forEach((x) => {
        if (req.body[x] !== task[x]) {
          update[x] = req.body[x];
        }
      });

      if (req.route.path === `/delete/:taskId` && !task.isDeleted) {
        update.isDeleted = true;
      }

      if (Object.keys(update).length > 0) {
        update.updatedBy = res.locals.user._id;
        update.organization = res.locals.user.organization;

        task = await Task.update(task._id, update);
      }

      if (req.route.path === `/delete/:taskId`) {
        await updateManyAreasAndSectorsForDelete({
          sectors: task.sectors,
          areas: task.areas,
        });

        createResponse(res, 200);
        return;
      }

      if (req.route.path === "/edit/:taskId") {
        createResponse(res, 200, { response : {_id: task._id }})
        return;
      }

      res.response = { _id: task._id };
      res.sender = {
        task: task,
      };
      next();
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  validateInputForCreateMany: async (req, res, next) => {
    try {
      //required field
      let fieldsRequired = ["modules", "type", "assignedTo"];
      let checkFieldsRequired = Object.keys(req.body).filter((x) =>
        fieldsRequired.includes(x)
      );

      if (checkFieldsRequired.length < fieldsRequired.length) {
        createResponse(res, 400, {
          message: errorMessage.fieldsRequired(fieldsRequired),
        });
        return;
      }

      if (!Array.isArray(req.body.modules)) {
        createResponse(res, 400);
        return;
      }

      if (req.body.type && !moduleType.includes(req.body.type)) {
        createResponse(res, 400, { message: errorMessage.invalidType });
        return;
      }

      //validate input modules
      let modules = [];
      if (req.body.modules && req.body.type) {
        modules = await getAllModule(req.body.modules, req.body.type);
      }

      if (req.body.modules && modules.length !== req.body.modules.length) {
        createResponse(res, 400, { message: errorMessage.moduleNotFound });
        return;
      }

      //assignedTo check
      let assignedTo;
      if (req.body.assignedTo) {
        assignedTo = await getUserData({
          userId: req.body.assignedTo,
        });
      }

      if (assignedTo && assignedTo.code !== "200") {
        createResponse(res, 404, { message: errorMessage.assignedToNotFound });
        return;
      }

      if (req.body.status && !["open", "complete"].includes(req.body.status)) {
        createResponse(res, 400, { message: errorMessage.invalidStatus });
        return;
      }

      if (req.body.description && req.body.description.split(" ").length > 300) {
        createResponse(res, 400, { message: errorMessage.descriptionLength });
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

  createMany: async (req, res, next) => {
    try {
      let dataToCreate = {
        createdBy: res.locals.user._id,
        organization: res.locals.user.organization,
        updatedBy: res.locals.user._id,
        sectors: res.locals.sectors,
        areas: res.locals.areas,
      };

      Object.keys(req.body).forEach((x) => {
        if (!x.hasOwnProperty("modules")) {
          dataToCreate[x] = req.body[x];
        }
      });

      let tasks = req.body.modules.map((x) => {
        return {
          ...dataToCreate,
          module: x,
        };
      });

      let newTasks = await Task.createMany(tasks);
      let areas = [];
      let sectors = [];

      newTasks.forEach((x) => {
        x.areas.forEach((y) => {
          areas.push(y);
        });
        x.sectors.forEach((y) => {
          sectors.push(y);
        });
      });

      await updateManyAreasAndSectorsForCreate({
        sectors: sectors,
        areas: areas,
      });

      res.sender = {
        task: newTasks,
      };

      next();
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  list: async (req, res) => {
    try {
      let fieldsToSort = ["subject", "-subject", "createdDate", "-createdDate"];

      if (req.query.sortBy && !fieldsToSort.includes(req.query.sortBy)) {
        createResponse(res, 400, {
          message: errorMessage.fieldsToSort(fieldsToSort),
        });
        return;
      }

      let query = {
        search: req.query.search,
        page: req.query.page ? req.query.page : 1,
        limit: req.query.limit ? req.query.limit : 10,
        sortBy: req.query.sortBy,
        status: req.query.status,
        organization: res.locals.user.organization,
        dueDate: req.query.dueDate,
        filter: req.query.filter ? req.query.filter : "all",
        userId: res.locals.user._id
      };

      if (req.query.myTask === "true") {
        query.assignedTo = res.locals.user._id;
      }

      if (req.query.assignedTo) {
        if (!Array.isArray(req.query.assignedTo)) {
          query.assignedTo = req.query.assignedTo.split(",");
        } else {
          query.assignedTo = req.query.assignedTo;
        }
      }

      let tasks = await Task.search(query);

      let assigneeIds = tasks.docs.map((x) => x.assignedTo);
      let getAssignees = await getUserList({
        userIds: assigneeIds,
      });
      let assignees = getAssignees.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      tasks.docs = tasks.docs.map((x) => {
        return {
          _id: x._id,
          subject: x.subject || null,
          type: x.type,
          module: {
            _id: x.module._id,
            name: x.module.name || x.module.subject,
          },
          description: x.description || null,
          dueDate: x.dueDate || null,
          status: x.status || null,
          assignedTo: assignees[x.assignedTo],
        };
      });

      createResponse(res, 200, { response: tasks });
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
};

module.exports = taskController;
