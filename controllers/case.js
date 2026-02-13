const Case = require("../models/case");
const CaseOrigin = require("../models/caseOrigin");
const CasePriority = require("../models/casePriority");
const CaseReason = require("../models/caseReason");
const CaseStatus = require("../models/caseStatus");
const CaseType = require("../models/caseType");
const Account = require("../models/account");
const Contact = require("../models/contact");

const { createResponse } = require("../helpers/httpResponse");
const { getUserData, getUserList } = require("../helpers/getDataFromMainApp");

const config = require("../config");

const errorMessage = require("../errorMessage");

const {
  updateManyAreasAndSectorsForDelete,
  updateManyAreasAndSectorsForCreate,
} = require("../helpers/updateAreasAndSectors");

const caseController = {
  list: async (req, res) => {
    try {
      let cases = await Case.search({
        owner: req.query.owner,
        search: req.query.search,
        page: req.query.page ? req.query.page : 1,
        limit: req.query.limit ? req.query.limit : 10,
        sortBy: req.query.sortBy,
        status: req.query.status,
        origin: req.query.origin,
        priority: req.query.priority,
        organization: res.locals.user.organization,
        ownData: res.locals.userAccess.find((x) => x.name == "Read Own Data")
          ? res.locals.user._id
          : undefined,
        areas: res.locals.userAccess.find((x) => x.name == "Read Regional Data")
          ? res.locals.areas
          : undefined,
      });

      let ownerIds = cases.docs.map((x) => x.owner);
      let getOwners = await getUserList({
        userIds: ownerIds,
      });

      let owners = getOwners.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      cases.docs = cases.docs.map((casee) => {
        return {
          _id: casee._id,
          number: casee.number ? casee.number : 0,
          account: casee.account,
          subject: casee.subject,
          status: casee.status,
          origin: casee.origin,
          priority: casee.priority,
          owner: owners[casee.owner] ? owners[casee.owner] : null,
        };
      });

      createResponse(res, 200, { response: cases });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  findAll: async (req, res) => {
    try {
      req.query.organization = res.locals.user.organization;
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
      const cases = await Case.findAll(req.query);
      if (!cases) {
        createResponse(res, 404, { message: errorMessage.caseNotFound });
      }

      const ownerIds = cases.map((casee) => casee.owner);

      const getOwners = await getUserList({
        userIds: ownerIds,
      });

      let owners = getOwners.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      cases.forEach((casee) => {
        (casee.owner = owners[casee.owner] ? owners[casee.owner] : null),
          (casee.displayName = `${casee.subject} - ${casee.contact.name}`);
      });

      createResponse(res, 200, { response: cases });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  getById: async (req, res) => {
    try {
      const casee = await Case.findOne({
        _id: req.params.caseId,
      });

      if (!casee) {
        createResponse(res, 404, { message: errorMessage.caseNotFound });
        return;
      }

      let owner = await getUserData({
        userId: casee.owner,
      });

      casee.owner = {
        _id: owner.response._id,
        name: owner.response.name,
      };

      createResponse(res, 200, { response: casee });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  validationInput: async (req, res, next) => {
    try {
      if (
        req.route.path === "/create" &&
        (!req.body.account ||
          !req.body.contact ||
          !req.body.status ||
          !req.body.origin ||
          !req.body.priority ||
          !req.body.subject)
      ) {
        createResponse(res, 400, {
          message: errorMessage.fieldsRequired([
            "account",
            "contact",
            "status",
            "origin",
            "priority",
            "subject",
          ]),
        });
        return;
      }

      const account = await Account.findOne({ _id: req.body.account });
      if (!account) {
        createResponse(res, 404, { message: errorMessage.accountNotFound });
        return;
      }

      const contact = await Contact.findOne({ _id: req.body.contact });
      if (!contact) {
        createResponse(res, 404, { message: errorMessage.contactNotFound });
        return;
      }

      const status = await CaseStatus.findOne({ _id: req.body.status });
      if (!status) {
        createResponse(res, 404, { message: errorMessage.caseStatusNotFound });
        return;
      }

      const origin = await CaseOrigin.findOne({ _id: req.body.origin });
      if (!origin) {
        createResponse(res, 404, { message: errorMessage.caseOriginNotFound });
        return;
      }
      const priority = await CasePriority.findOne({ _id: req.body.priority });
      if (!priority) {
        createResponse(res, 404, {
          message: errorMessage.casePriorityNotFound,
        });
        return;
      }

      if (req.body.type) {
        const type = await CaseType.findOne({ _id: req.body.type });
        if (!type) {
          createResponse(res, 404, { message: errorMessage.caseTypeNotFound });
          return;
        }
      }

      if (req.body.reason) {
        const reason = await CaseReason.findOne({ _id: req.body.reason });
        if (!reason) {
          createResponse(res, 404, {
            message: errorMessage.caseReasonNotFound,
          });
          return;
        }
      }

      const owner = await getUserList({
        userIds: [req.body.owner],
      });

      if (owner.response.length == 0) {
        createResponse(res, 404, { message: errorMessage.userNotFound });
        return;
      }

      return next();
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  create: async (req, res, next) => {
    try {
      const date = new Date();
      const todayYear = date.getFullYear().toString().slice(-2);
      const todayMonth = ("0" + (date.getMonth() + 1)).slice(-2);

      let storedCase = await Case.findAll({
        organization: res.locals.user.organization,
        number: { $regex: `${todayMonth}${todayYear}`, $options: "i" },
        allData: true,
      });

      let fullCaseNumber = `${todayMonth}${todayYear}-0000001`;

      if (storedCase.length > 0) {
        // caseNumberDataExample : [
        //    {
        //        "number": "0621-0001000"
        //    },
        // ]
        storedCase = storedCase.filter((val) => val.number != undefined);

        storedCase = storedCase.sort(
          (a, b) => b.number.split("-")[1] - a.number.split("-")[1]
        );
        const templateCaseNumber = "0000000";
        const lastCaseNumber = parseInt(storedCase[0].number.split("-")[1]);
        const nextCaseNumber = (lastCaseNumber + 1).toString();
        const caseNumber = (templateCaseNumber + nextCaseNumber).slice(
          -templateCaseNumber.length
        );
        fullCaseNumber = `${todayMonth}${todayYear}-${caseNumber}`;
      }

      const casee = await Case.create({
        number: fullCaseNumber,
        account: req.body.account,
        contact: req.body.contact,
        owner: res.locals.user._id,
        status: req.body.status,
        origin: req.body.origin,
        priority: req.body.priority,
        type: req.body.type ? req.body.type : null,
        reason: req.body.reason ? req.body.reason : null,
        subject: req.body.subject,
        description: req.body.description ? req.body.description : null,
        createdBy: res.locals.user._id,
        organization: res.locals.user.organization,
        updatedBy: res.locals.user._id,
        sectors: res.locals.sectors,
        areas: res.locals.areas,
      });

      await updateManyAreasAndSectorsForCreate({
        sectors: casee.sectors,
        areas: casee.areas,
      });

      const newCase = await Case.findOne({
        _id: casee._id,
      });

      res.response = { _id: casee._id };
      res.sender = {
        case: newCase,
      };
      next();
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  update: async (req, res) => {
    try {
      const casee = await Case.findOne({ _id: req.params.caseId });

      if (!casee) {
        createResponse(res, 404, { message: errorMessage.caseNotFound });
        return;
      }

      let update = {};
      update.updatedBy = res.locals.user._id;
      update.organization = res.locals.user.organization;

      if (!casee.number) {
        const date = new Date(casee.createdDate);
        const getYear = date.getFullYear().toString().slice(-2);
        const getMonth = ("0" + (date.getMonth() + 1)).slice(-2);

        let storedCase = await Case.findAll({
          organization: res.locals.users.organization,
          number: { $regex: `${getMonth}${getYear}`, $options: "i" },
          allData: true,
        });

        let fullCaseNumber = `${getMonth}${getYear}-0000001`;

        if (storedCase.length > 0) {
          storedCase = storedCase.filter((val) => val.number != undefined);
          storedCase = storedCase.sort(
            (a, b) => b.number.split("-")[1] - a.number.split("-")[1]
          );
          const templateCaseNumber = "0000000";
          const lastCaseNumber = parseInt(storedCase[0].number.split("-")[1]);
          const nextCaseNumber = (lastCaseNumber + 1).toString();
          const caseNumber = (templateCaseNumber + nextCaseNumber).slice(
            -templateCaseNumber.length
          );
          fullCaseNumber = `${getMonth}${getYear}-${caseNumber}`;
        }

        update.number = fullCaseNumber;
      }

      if (req.route.path === "/delete/:caseId" && !casee.isDeleted) {
        update.isDeleted = true;
        await Case.update(casee._id, update);
        createResponse(res, 200, { response: { _id: casee._id } });
        return;
      }

      if (req.body.account && req.body.account !== casee.account) {
        update.account = req.body.account;
      }

      if (req.body.contact && req.body.contact !== casee.contact) {
        update.contact = req.body.contact;
      }

      if (req.body.owner && req.body.owner !== casee.owner) {
        update.owner = req.body.owner;
      }

      if (req.body.status && req.body.status !== casee.status) {
        update.status = req.body.status;
      }

      if (req.body.origin && req.body.origin !== casee.origin) {
        update.origin = req.body.origin;
      }

      if (req.body.priority && req.body.priority !== casee.priority) {
        update.priority = req.body.priority;
      }

      if (req.body.type && req.body.type !== casee.type) {
        update.type = req.body.type;
      }

      if (req.body.reason && req.body.reason !== casee.reason) {
        update.reason = req.body.reason;
      }

      if (req.body.subject && req.body.subject !== casee.subject) {
        update.subject = req.body.subject;
      }

      if (req.body.description && req.body.description !== casee.description) {
        update.description = req.body.description;
      }

      if (Object.keys(update).length > 0) {
        await Case.update(casee._id, update);
      }

      createResponse(res, 200, { response: { _id: casee._id } });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  changeOwner: async (req, res, next) => {
    try {
      if (!Array.isArray(req.body.cases)) {
        createResponse(res, 400);
        return;
      }

      //check owner
      const owner = await getUserData({
        userId: req.body.owner,
      });

      if (owner && owner.code !== "200") {
        createResponse(res, 404, { message: errorMessage.ownerNotFound });
        return;
      }

      const cases = req.body.cases.map((casee) => {
        return { _id: casee };
      });

      await Case.updateMany(
        { $or: cases },
        { $set: { owner: req.body.owner, updatedBy: res.locals.user._id } }
      );

      res.sender = {
        cases: [],
      };
      for (const _case of cases) {
        const caseRecord = await Case.findOne({ _id: _case._id });
        res.sender.cases.push(caseRecord);
      }

      next();
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  changeStatus: async (req, res) => {
    try {
      if (!Array.isArray(req.body.cases)) {
        createResponse(res, 400);
        return;
      }

      //check status
      const status = await CaseStatus.findOne({ _id: req.body.status });
      if (!status) {
        createResponse(res, 404, { message: errorMessage.caseStatusNotFound });
      }

      const cases = req.body.cases.map((casee) => {
        return { _id: casee };
      });

      await Case.updateMany(
        { $or: cases },
        { $set: { status: req.body.status, updatedBy: res.locals.user._id } }
      );

      createResponse(res, 200);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  deleteMany: async (req, res) => {
    try {
      if (!Array.isArray(req.body.cases)) {
        createResponse(res, 400);
        return;
      }

      let cases = req.body.cases.map((casee) => {
        return { _id: casee };
      });

      //get areas & sectors
      let allCase = await Case.findAll({ _id: { $in: req.body.cases } });
      let areas = [];
      let sectors = [];

      allCase.forEach((x) => {
        x.areas.forEach((y) => {
          areas.push(y);
        });
        x.sectors.forEach((y) => {
          sectors.push(y);
        });
      });

      await Case.updateMany(
        { $or: cases },
        { $set: { isDeleted: true, updatedBy: res.locals.user._id } }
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

module.exports = caseController;
