const Contact = require("../models/contact");
const Account = require("../models/account");
const OpportunityContact = require("../models/opportunityContact");

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");
const { getUserData, getUserList } = require("../helpers/getDataFromMainApp");
const ObjectId = require("mongoose").Types.ObjectId;

const {
  updateManyAreasAndSectorsForDelete,
  updateManyAreasAndSectorsForCreate,
} = require("../helpers/updateAreasAndSectors");

const errorMessage = require("../errorMessage");

const contactController = {
  list: async (req, res) => {
    try {
      let fieldsToSort = ["name", "-name", "account", "-account"];

      if (req.query.sortBy && !fieldsToSort.includes(req.query.sortBy)) {
        createResponse(res, 400, {
          message: errorMessage.fieldsToSort(fieldsToSort),
        });
        return;
      }

      let contacts = await Contact.search({
        owner: req.query.owner,
        search: req.query.search,
        page: req.query.page ? req.query.page : 1,
        limit: req.query.limit ? req.query.limit : 10,
        sortBy: req.query.sortBy,
        organization: res.locals.user.organization,
        ownData: res.locals.userAccess.find((x) => x.name == "Read Own Data")
          ? res.locals.user._id
          : undefined,
        areas: res.locals.userAccess.find((x) => x.name == "Read Regional Data")
          ? res.locals.areas
          : undefined,
      });

      let ownerIds = contacts.docs.map((x) => x.owner);
      let getOwners = await getUserList({
        userIds: ownerIds,
      });
      let owners = getOwners.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      contacts.docs = contacts.docs.map((x) => {
        return {
          _id: x._id,
          account: x.account,
          name: x.name,
          title: x.title || "-",
          phone: x.phone || "-",
          email: x.email || "-",
          owner: owners[x.owner] || null,
        };
      });

      createResponse(res, 200, { response: contacts });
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

  findByOpportunity: async (req, res) => {
    try {
      let opportunityContacts = await OpportunityContact.findAll({
        opportunity: req.query.opportunity,
      });

      let idOpportunityContacts = opportunityContacts.map((x) => {
        return x.contact._id;
      });

      let findContacts = await Contact.findAll({
        _id: { $in: idOpportunityContacts },
      });

      let contacts = findContacts.map((x) => {
        return {
          _id: x._id,
          account: x.account,
          name: x.name,
          title: x.title,
          phone: x.phone,
          email: x.email,
          displayName: `${x.name} - ${x.account.name}`,
        };
      });

      createResponse(res, 200, { response: contacts });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  findAll: async (req, res) => {
    try {
      if (req.query.opportunity && ObjectId.isValid(req.query.opportunity)) {
        contactController.findByOpportunity(req, res);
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
      let contacts = await Contact.findAll(req.query);

      contacts = contacts.map((x) => {
        return {
          _id: x._id,
          account: x.account,
          name: x.name,
          title: x.title,
          phone: x.phone,
          email: x.email,
          displayName: `${x.name} - ${x.account.name}`,
        };
      });

      createResponse(res, 200, { response: contacts });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  validateInput: async (req, res, next) => {
    try {
      let fieldsRequired = ["account", "name"];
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

      if (req.body.account && !ObjectId.isValid(req.body.account)) {
        createResponse(res, 400, { message: errorMessage.invalidAccountId });
        return;
      }

      //check account
      const account = await Account.findOne({
        _id: req.body.account,
      });

      if (req.body.account && !account) {
        createResponse(res, 404, { message: errorMessage.accountNotFound });
        return;
      }

      const { validatePhoneNumber } = require("../helpers/validateInput");
      if (req.body.phone && !validatePhoneNumber(req.body.phone)) {
        createResponse(res, 400, { message: errorMessage.invalidPhoneNumber });
        return;
      }

      next();
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  create: async (req, res) => {
    try {
      let dataToCreate = {
        owner: res.locals.user._id,
        createdBy: res.locals.user._id,
        organization: res.locals.user.organization,
        updatedBy: res.locals.user._id,
        sectors: res.locals.sectors,
        areas: res.locals.areas,
      };

      Object.keys(req.body).forEach((x) => {
        dataToCreate[x] = req.body[x];
      });

      let contact = await Contact.create(dataToCreate);

      await updateManyAreasAndSectorsForCreate({
        sectors: contact.sectors,
        areas: contact.areas,
      });

      createResponse(res, 200, {
        response: {
          _id: contact._id,
          name: contact.name,
        },
      });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  getById: async (req, res) => {
    try {
      if (!ObjectId.isValid(req.params.contactId)) {
        createResponse(res, 400);
        return;
      }

      let contact = await Contact.findOne({
        _id: req.params.contactId,
      });

      if (!contact) {
        createResponse(res, 404, { message: errorMessage.contactNotFound });
        return;
      }

      let owner = await getUserData({
        userId: contact.owner,
      });

      const response = {
        _id: contact._id,
        name: contact.name,
        email: contact.email || null,
        title: contact.title || null,
        phone: contact.phone || null,
        account: contact.account,
        owner: {
          _id: owner.response._id,
          name: owner.response.name,
        },
        department: contact.department || null,
        country: contact.country || null,
        province: contact.province || null,
        city: contact.city || null,
        street: contact.street || null,
        postalCode: contact.postalCode || null,
      };

      createResponse(res, 200, { response: response });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  update: async (req, res) => {
    try {
      let contact = await Contact.findOne({
        _id: req.params.contactId || req.body.contactId,
      });

      if (!contact) {
        createResponse(res, 404, {
          message: errorMessage.contactNotFound,
        });
        return;
      }

      let update = {};

      Object.keys(req.body).forEach((x) => {
        if (
          req.body[x] !== null &&
          req.body[x] !== undefined &&
          req.body[x] !== contact[x]
        ) {
          update[x] = req.body[x];
        }
      });

      if (req.route.path === `/delete/:contactId` && !contact.isDeleted) {
        update.isDeleted = true;
      }

      if (Object.keys(update).length > 0) {
        update.updatedBy = res.locals.user._id;
        update.organization = res.locals.user.organization;
        contact = await Contact.update(contact._id, update);
      }

      if (req.route.path === `/delete/:contactId`) {
        await updateManyAreasAndSectorsForDelete({
          sectors: contact.sectors,
          areas: contact.areas,
        });
        createResponse(res, 200);
        return;
      }
      createResponse(res, 200, { response: { _id: contact._id } });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  changeOwner: async (req, res) => {
    try {
      if (!Array.isArray(req.body.contacts)) {
        createResponse(res, 400);
        return;
      }

      //check owner
      let owner = await getUserData({
        userId: req.body.owner,
      });

      if (owner && owner.code !== "200") {
        createResponse(res, 404, { message: errorMessage.userNotFound });
        return;
      }

      let contacts = req.body.contacts.map((x) => {
        return { _id: x };
      });

      await Contact.updateMany(
        { $or: contacts },
        { owner: req.body.owner, updatedBy: res.locals.user._id }
      );

      createResponse(res, 200);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  deleteMany: async (req, res) => {
    try {
      if (!Array.isArray(req.body.contacts)) {
        createResponse(res, 400);
        return;
      }

      //check owner
      let owner = await getUserData({
        userId: req.body.owner,
      });

      if (owner && owner.code !== "200") {
        createResponse(res, 404, { message: errorMessage.userNotFound });
        return;
      }

      let contacts = req.body.contacts.map((x) => {
        return { _id: x };
      });

      //get areas & sectors
      let allContact = await Contact.findAll({
        _id: { $in: req.body.contacts },
      });
      let areas = [];
      let sectors = [];

      allContact.forEach((x) => {
        x.areas.forEach((y) => {
          areas.push(y);
        });
        x.sectors.forEach((y) => {
          sectors.push(y);
        });
      });

      await Contact.updateMany(
        { $or: contacts },
        { isDeleted: true, updatedBy: res.locals.user._id }
      );

      await updateManyAreasAndSectorsForDelete({
        areas: [...new Set(areas)],
        sectors: [...new Set(sectors)],
      });

      createResponse(res, 200);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
};

module.exports = contactController;
