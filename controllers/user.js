const User = require("../models/user");
const Group = require("../models/group");
const queryString = require("query-string");
var CryptoJS = require("crypto-js");

const { createResponse } = require("../helpers/httpResponse");
const ObjectId = require("mongoose").Types.ObjectId;
const { getUserData, getUserList } = require("../helpers/getDataFromMainApp");
const { sendEmail } = require("../helpers/notifications/notification");
const template = require("../helpers/notifications/template");

const errorMessage = require("../errorMessage");
const config = require("../config");

const userController = {
  list: async (req, res) => {
    try {
      let fieldsToSort = ["name", "-name", "createdDate", "-createdDate"];

      if (req.query.sortBy && !fieldsToSort.includes(req.query.sortBy)) {
        createResponse(res, 400, {
          message: errorMessage.fieldsToSort(fieldsToSort),
        });
        return;
      }

      let users = await User.search({
        createdBy: req.query.createdBy,
        manager: req.query.manager,
        role: req.query.role,
        search: req.query.search,
        page: req.query.page ? req.query.page : 1,
        limit: req.query.limit ? req.query.limit : 10,
        sortBy: req.query.sortBy,
        group: req.query.group,
        organization: res.locals.user.organization,
      });

      let userIds = users.docs.map((x) => x.createdBy);
      let getUsers = await getUserList({
        userIds: userIds,
      });
      let creators = getUsers.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      let managerIds = users.docs.map((x) => x.manager);
      let getManagers = await getUserList({
        userIds: managerIds,
      });
      let managers = getManagers.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      users.docs = users.docs.map((x) => {
        return {
          _id: x._id,
          name: x.name,
          email: x.email,
          role: x.role,
          groups: x.groups,
          manager: managers[x.manager],
          createdBy: creators[x.createdBy],
          confirmationStatus: x.confirmationStatus || null,
        };
      });

      createResponse(res, 200, { response: users });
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
      let users = await User.findAll(req.query);
      createResponse(res, 200, { response: users });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  findManagers: async (req, res) => {
    try {
      let findAllGroup = await Group.findAllGroup({
        _id: req.body.groups,
        organization: res.locals.user.organization,
      });

      let users = await User.findAllManager({
        name: req.query.name,
        groups: findAllGroup[0].groups,
      });
      createResponse(res, 200, { response: users });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  getById: async (req, res) => {
    try {
      if (!ObjectId.isValid(req.params.userId)) {
        createResponse(res, 400);
        return;
      }

      let user = await User.findOne({
        _id: req.params.userId,
      });

      if (!user) {
        createResponse(res, 404, { message: errorMessage.userNotFound });
        return;
      }

      let userIds = [user.createdBy, user.updatedBy, user.manager];
      let getUsers = await getUserList({
        userIds: userIds,
      });
      let users = getUsers.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      user.createdBy = users[user.createdBy];
      user.updatedBy = users[user.updatedBy];
      user.manager = users[user.manager];

      createResponse(res, 200, { response: user });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  validateInput: async (req, res, next) => {
    try {
      //required field
      let fieldsRequired = ["name", "email", "role", "groups"];
      let checkFieldsRequired = Object.keys(req.body).filter((x) =>
        fieldsRequired.includes(x)
      );

      const userCrm = await User.findOne({
        email: req.body.email,
        organization: res.locals.user.organization,
      });

      
      if (req.route.path === "/user/create" && userCrm) {
        return createResponse(res, 403, {
          message: errorMessage.emailAlreadyExist,
        });
      }

      const currentUser = await getUserData({
        emailAddress: req.body.email,
      });
      

      if (!currentUser.response.organization) {
        createResponse(res, 403, { message: errorMessage.notOrganization });
        return;
      }

      if (
        currentUser.response.organization + "" !==
        res.locals.user.organization + ""
      ) {
        createResponse(res, 403, {
          message: errorMessage.userInAnotherOrganization,
        });
        return;
      }
      req.body.user = currentUser.response._id;

      if (!req.body.user) {
        createResponse(res, 404, { message: errorMessage.userNotFound });
        return;
      }

      if (
        req.route.path === "/user/create" &&
        checkFieldsRequired.length < fieldsRequired.length
      ) {
        createResponse(res, 400, {
          message: errorMessage.fieldsRequired(fieldsRequired),
        });
        return;
      }

      next();
    } catch (error) {
      //when user not found, invite unregistered user
      if (error.response && error.response.status === 404) {
        userController.inviteUnregisteredUser(req, res);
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

      let user = await User.create(dataToCreate);

      createResponse(res, 200, { response: { _id: user._id } });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  update: async (req, res) => {
    try {
      let user = await User.findOne({
        _id: req.params.userId || req.body.userId,
      });

      if (!user) {
        createResponse(res, 404, {
          message: errorMessage.userNotFound,
        });
        return;
      }

      let update = {};

      Object.keys(req.body).forEach((x) => {
        if (req.body[x] !== user[x]) {
          update[x] = req.body[x];
        }
      });

      if (req.route.path === `/user/delete/:userId` && !user.isDeleted) {
        update.isDeleted = true;
      }

      if (Object.keys(update).length > 0) {
        update.updatedBy = res.locals.user._id;
        update.organization = res.locals.user.organization;

        user = await User.update(user._id, update);
      }

      if (req.route.path === `/user/delete/:userId`) {
        createResponse(res, 200);
        return;
      }
      createResponse(res, 200, { response: { _id: user._id } });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  onboarding: async (req, res) => {
    try {
      let module = req.params.module;

      let user = await User.findOne({
        user: res.locals.user._id,
        organization: res.locals.user.organization,
      });

      user.onBoarding = user.onBoarding || { lead: false };

      switch (module) {
        case "lead":
          user.onBoarding.lead = true;
          break;
      }

      user.updatedBy = res.locals.user._id;

      user = await User.update(user._id, user);

      createResponse(res, 200, { response: { _id: user._id } });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  getAccess: async (req, res) => {
    try {
      if (!ObjectId.isValid(res.locals.user._id)) {
        createResponse(res, 500);
        return;
      }

      let user = await User.findOne({
        user: res.locals.user._id,
        organization: res.locals.user.organization,
      });

      if (!user) {
        createResponse(res, 404, { message: errorMessage.userNotFound });
        return;
      }

      let userIds = [user.manager];
      let getUsers = await getUserList({
        userIds: userIds,
      });
      let users = getUsers.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      user.manager = users[user.manager];
      user.onBoarding = user.onBoarding || {
        lead: false,
      };

      const response = {
        ...user,
        registration: {
          hadOnBoarding: user.hadOnBoarding || false,
          onBoardingDate: user.onBoardingDate || null,
          membership: res.locals.user.crm.membership,
          expirationMembership:
            res.locals.user.crm.expirationMembership || null,
          hasExpired:
            new Date() <= new Date(res.locals.user.crm.expirationMembership)
              ? false
              : true,
          userQuota: res.locals.user.crm.userQuota,
          status: res.locals.user.crm.status,
        },
      };

      createResponse(res, 200, { response: response });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  inviteUnregisteredUser: async (req, res) => {
    try {
      const { name, email, role, groups, manager } = req.body;

      const newUser = await User.create({
        name: name,
        email: email,
        role: role,
        groups: groups,
        manager: manager || null,
        createdBy: res.locals.user._id,
        updatedBy: res.locals.user._id,
        organization: res.locals.user.organization,
        confirmationStatus: "Pending",
      });

      let token = CryptoJS.AES.encrypt(email, email).toString();
      const data = {
        o: newUser.organization,
        c: "crm",
        e: email,
        t: token,
      };

      let query = queryString.stringify(data);

      /** Send email notification by publishin message queue */
      const actionUrl = `${config.arvisAppBaseUrl}app/create-account?${query}`;
      await sendEmail({
        email: email,
        template: template.userInvitation,
        model: {
          receiver_name: name,
          invite_sender_name: res.locals.user.name,
          invite_sender_organization_name: res.locals.user.organizationName,
          product_name: "Arvis CRM",
          action_url: actionUrl,
        },
      });

      createResponse(res, 200, {
        response: {
          _id: newUser._id,
        },
      });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
};

module.exports = userController;
