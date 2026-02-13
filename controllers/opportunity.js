const Opportunity = require("../models/opportunity");
const OpportunityType = require("../models/opportunityType");
const OpportunityStage = require("../models/opportunityStage");
const OpportunityStageHistory = require("../models/opportunityStageHistory");
const OpportunityContact = require("../models/opportunityContact");
const OpportunityProduct = require("../models/opportunityProduct");
const Product = require("../models/product");
const Account = require("../models/account");
const LeadSource = require("../models/leadSource");
const Contact = require("../models/contact");

const { getUserData, getUserList } = require("../helpers/getDataFromMainApp");
const {
  submitRequest,
  findRequest,
} = require("../helpers/integrations/approval");

const getAnnualRevenue = require("../helpers/getAnnualRevenueFromOpportunities");
const {
  triggerQuoteManageProducts,
} = require("../helpers/triggerManageProduct");

const { createResponse } = require("../helpers/httpResponse");
const config = require("../config");

const closedStage = { id: "60581ef11abb4503f0ea3965", name: "Closed" };

const errorMessage = require("../errorMessage");

const {
  updateManyAreasAndSectorsForDelete,
  updateManyAreasAndSectorsForCreate,
} = require("../helpers/updateAreasAndSectors");

const s3 = require("../services/s3");
const path = require("path");
const FileType = require("file-type");
const getTotalPrice = require("../helpers/calculateTotalPriceProduct");

const ObjectId = require("mongoose").Types.ObjectId;

const opportunityController = {
  list: async (req, res) => {
    try {
      if (
        (req.query.closeQuarter &&
          !["first", "second", "third", "fourth"].includes(
            req.query.closeQuarter
          )) ||
        (req.query.closeStatus &&
          !["won", "lost"].includes(req.query.closeStatus))
      ) {
        createResponse(res, 400);
        return;
      }

      let options = {
        owner: req.query.owner,
        search: req.query.search,
        page: req.query.page ? req.query.page : 1,
        limit: req.query.limit ? req.query.limit : 10,
        sortBy: req.query.sortBy,
        stage: req.query.stage,
        closeYear: req.query.closeYear,
        closeQuarter: req.query.closeQuarter,
        organization: res.locals.user.organization,
        ownData: res.locals.userAccess.find((x) => x.name == "Read Own Data")
          ? res.locals.user._id
          : undefined,
        areas: res.locals.userAccess.find((x) => x.name == "Read Regional Data")
          ? res.locals.areas
          : undefined,
      };

      if (req.query.closeStatus) {
        (options.stage = closedStage.id),
          (options.closeStatus = req.query.closeStatus);
      }

      let opportunities = await Opportunity.search(options);

      for (const opportunity of opportunities.docs) {
        let contacts = await OpportunityContact.findAll({
          opportunity: opportunity._id,
        });

        if (contacts.length > 0) {
          contacts = contacts.map((contact) => {
            return {
              _id: contact.contact._id,
              name: contact.contact.name,
            };
          });
        }

        opportunity.contacts = contacts;

        if (opportunity.stage.name == "Closed") {
          const history = await OpportunityStageHistory.findOne({
            opportunity: opportunity._id,
            stage: opportunity.stage._id,
          });

          if (history) {
            opportunity.stage.status = history.closeStatus;
            if (history.closeStatus == "lost") {
              opportunity.stage.reason = {
                _id: history.lostReason._id,
                name: history.lostReason.name,
              };
            }
          }
        }
      }

      let ownerIds = opportunities.docs.map((x) => x.owner);
      let getOwners = await getUserList({
        userIds: ownerIds,
      });

      let owners = getOwners.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      opportunities.docs = opportunities.docs.map((opportunity) => {
        return {
          _id: opportunity._id,
          estimatedRevenue: opportunity.estimatedRevenue,
          actualRevenue: opportunity.actualRevenue
            ? opportunity.actualRevenue
            : 0,
          account: opportunity.account,
          name: opportunity.name,
          type: opportunity.type,
          stage: opportunity.stage,
          estimationDate: opportunity.estimationDate,
          closingDate: opportunity.closingDate,
          owner: owners[opportunity.owner] ? owners[opportunity.owner] : null,
          contacts: opportunity.contacts,
        };
      });

      createResponse(res, 200, { response: opportunities });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  findAll: async (req, res) => {
    try {
      if (req.query.contactId) {
        let contacts = await OpportunityContact.findAll({
          contact: req.query.contactId,
        });

        if (contacts.length == 0) {
          createResponse(res, 404, { message: errorMessage.contactNotFound });
          return;
        }

        const opportunityIds = [];

        for (const contact of contacts) {
          opportunityIds.push(contact.opportunity);
        }

        req.query.opportunityId = { $in: opportunityIds };
      }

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
      let opportunities = await Opportunity.findAll(req.query);
      for (const opportunity of opportunities) {
        let contacts = await OpportunityContact.findAll({
          opportunity: opportunity._id,
        });

        if (contacts.length > 0) {
          contacts = contacts.map((contact) => {
            return {
              _id: contact.contact._id,
              name: contact.contact.name,
            };
          });
        }

        opportunity.contacts = contacts;
      }

      const ownerIds = opportunities.map((opportunity) => opportunity.owner);

      const getOwners = await getUserList({
        userIds: ownerIds,
      });

      let owners = getOwners.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      opportunities.forEach((opportunity) => {
        opportunity.actualRevenue = opportunity.actualRevenue
          ? opportunity.actualRevenue
          : 0;
        opportunity.owner = owners[opportunity.owner]
          ? owners[opportunity.owner]
          : null;
        opportunity.displayName = `${opportunity.name} - ${opportunity.account.name}`;
      });

      createResponse(res, 200, { response: opportunities });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  getById: async (req, res) => {
    try {
      const opportunity = await Opportunity.findOne({
        _id: req.params.opportunityId,
      });

      if (!opportunity) {
        createResponse(res, 404, { message: errorMessage.opportunityNotFound });
        return;
      }

      let contacts = await OpportunityContact.findAll({
        opportunity: opportunity._id,
      });

      if (contacts.length > 0) {
        contacts = contacts.map((contact) => {
          return {
            _id: contact.contact._id,
            name: contact.contact.name,
          };
        });
      }

      opportunity.contacts = contacts;

      let owner = await getUserData({
        userId: opportunity.owner,
      });

      opportunity.owner = {
        _id: owner.response._id,
        name: owner.response.name,
      };

      let getApprovals = await findRequest({
        documents: [opportunity._id],
      });

      let approvals = getApprovals.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      opportunity.approval = approvals[opportunity._id];

      if (opportunity.approval) {
        let actionBy = await getUserData({
          userId: opportunity.approval.actionBy,
        });

        opportunity.approval.actionBy = {
          _id: actionBy.response._id,
          name: actionBy.response.name,
        };
      }

      if (opportunity.stage && opportunity.stage.name == "Closed") {
        let history = await OpportunityStageHistory.findOne({
          opportunity: opportunity._id,
          closeStatus: { $exists: true },
        });

        if (history) {
          opportunity.stage.status = history.closeStatus;
          if (history.closeStatus == "lost") {
            opportunity.stage.reason = {
              _id: history.lostReason._id,
              name: history.lostReason.name,
            };
          }
        }
      }

      /** on going develop for product */
      let opportunityProducts = await OpportunityProduct.findAll({
        opportunity: opportunity._id,
      });

      if (opportunityProducts.length > 0) {
        opportunityProducts = opportunityProducts.map((product) => {
          return {
            _id: product.product._id,
            name: product.product.name,
            price: product.listPrice,
            code: product.product.code,
            productDescription: product.product.productDescription,
            qty: product.qty,
            salesPrice: product.salesPrice,
            discount: product.discount,
            totalPrice: product.totalPrice,
          };
        });
      }

      opportunity.products = opportunityProducts;

      createResponse(res, 200, { response: opportunity });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  validateInput: async (req, res, next) => {
    //required field
    if (
      req.route.path === "/create" &&
      (!req.body.account ||
        !req.body.name ||
        !req.body.stage ||
        !req.body.estimationDate)
    ) {
      createResponse(res, 400, {
        message: errorMessage.fieldsRequired([
          "Opportunity name",
          "Account name",
          "stage",
          "estimation date",
        ]),
      });
      return;
    }

    if (req.body.account) {
      const account = await Account.findOne({ _id: req.body.account });
      if (!account) {
        createResponse(res, 404, { message: errorMessage.accountNotFound });
        return;
      }
    }

    if (req.body.type && req.body.type !== "") {
      const opportunityType = await OpportunityType.findOne({
        _id: req.body.type,
      });
      if (!opportunityType) {
        createResponse(res, 404, { message: errorMessage.typeNotFound });
        return;
      }
    }

    if (req.body.stage && req.body.stage !== "") {
      const opportunityStage = await OpportunityStage.findOne({
        _id: req.body.stage,
      });
      if (!opportunityStage) {
        createResponse(res, 404, { message: errorMessage.stageNotFound });
        return;
      }
    }

    if (req.body.source && req.body.stage !== "") {
      const leadSource = await LeadSource.findOne({ _id: req.body.source });
      if (!leadSource) {
        createResponse(res, 404, { message: errorMessage.leadNotFound });
        return;
      }
    }

    if (req.body.owner) {
      const owner = await getUserList({
        userIds: [req.body.owner],
      });

      if (owner.response.length == 0) {
        createResponse(res, 404, { message: errorMessage.userNotFound });
        return;
      }
    }

    if (req.body.contacts) {
      let contacts = req.body.contacts;
      let isContactExist;
      let isContactRelatedAccount;

      for (const contact of contacts) {
        isContactExist = await Contact.findOne({
          _id: contact,
        });

        if (!isContactExist) {
          createResponse(res, 404, { message: errorMessage.contactNotFound });
          return;
        }

        isContactRelatedAccount = await Contact.findOne({
          _id: contact,
          account: req.body.account,
        });

        if (!isContactRelatedAccount) {
          createResponse(res, 404, {
            message: errorMessage.contactNotRelatedAccount,
          });
          return;
        }
      }
    }

    const validateEstimatedRevenue =
      require("../helpers/validateInput").validatePositiveNumber;

    if (
      req.body.estimatedRevenue &&
      !validateEstimatedRevenue(req.body.estimatedRevenue)
    ) {
      createResponse(res, 400, {
        message: errorMessage.invalidEstimatedRevenue,
      });
      return;
    }

    return next();
  },
  create: async (req, res, next) => {
    try {
      let closingDate;
      const stage = await OpportunityStage.findOne({ _id: req.body.stage });
      if (stage.name == "Closed") {
        closingDate = new Date();
      }

      let opportunity = await Opportunity.create({
        account: req.body.account,
        name: req.body.name,
        type: req.body.type ? req.body.type : null,
        stage: req.body.stage ? req.body.stage : defaultStage,
        closingDate: closingDate,
        estimatedRevenue: req.body.estimatedRevenue,
        estimationDate: req.body.estimationDate,
        closeStatus: req.body.status ? req.body.status : undefined,
        source: req.body.source,
        description: req.body.description ? req.body.description : null,
        owner: res.locals.user._id,
        probability: req.body.probability,
        createdBy: res.locals.user._id,
        organization: res.locals.user.organization,
        updatedBy: res.locals.user._id,
        closeStatus: req.body.status ? req.body.status : undefined,
        sectors: res.locals.sectors,
        areas: res.locals.areas,
      });

      if (req.body.contacts) {
        let contacts = req.body.contacts;
        contacts = contacts.map((contact) => {
          return {
            opportunity: opportunity._id,
            contact,
          };
        });
        await OpportunityContact.insertMany(contacts);
      }

      await OpportunityStageHistory.create({
        opportunity: opportunity._id,
        stage: opportunity.stage,
        lostReason: req.body.reason,
        closeStatus: req.body.status ? req.body.status : undefined,
        createdBy: res.locals.user._id,
      });

      if (opportunity.actualRevenue && opportunity.closeStatus === "won") {
        await getAnnualRevenue(
          opportunity.account._id,
          res.locals.user.organization
        );
      }

      await Account.update(req.body.account, {
        lastOpportunityDate: new Date(),
      });

      await updateManyAreasAndSectorsForCreate({
        sectors: opportunity.sectors,
        areas: opportunity.areas,
      });

      res.response = { _id: opportunity._id, name: opportunity.name };
      res.sender = {
        opportunity: opportunity,
      };

      next();
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  update: async (req, res, next) => {
    try {
      const opportunity = await Opportunity.findOne({
        _id: req.params.opportunityId,
      });

      if (!opportunity) {
        createResponse(res, 404, { message: errorMessage.opportunityNotFound });
        return;
      }

      let update = {};
      update.updatedBy = res.locals.user._id;
      update.organization = res.locals.user.organization;

      if (
        req.route.path === "/delete/:opportunityId" &&
        !opportunity.isDeleted
      ) {
        update.isDeleted = true;
        await Opportunity.update(opportunity._id, update);
        await OpportunityContact.updateMany(
          { opportunity: opportunity._id },
          { $set: { isDeleted: true } }
        );
        await getAnnualRevenue(
          opportunity.account._id,
          res.locals.user.organization
        );

        createResponse(res, 200, { response: { _id: opportunity._id } });
        return;
      }

      if (
        req.body.account &&
        req.body.account !== "" &&
        req.body.account != opportunity.account._id
      ) {
        update.account = req.body.account;
      }

      if (
        req.body.name &&
        req.body.name !== "" &&
        req.body.name != opportunity.name
      ) {
        update.name = req.body.name;
      }

      if (
        (opportunity.type && req.body.type != opportunity.type._id) ||
        (req.body.type && !opportunity.type)
      ) {
        update.type = req.body.type === "" ? undefined : req.body.type;
      }

      if (req.body.stage && req.body.stage != opportunity.stage._id) {
        update.closingDate = undefined;
        update.closeStatus = undefined;
        update.stage = req.body.stage;

        if (req.body.stage == closedStage.id) {
          update.closingDate = new Date();
          update.closeStatus = req.body.status;
        }
      }

      if (
        req.body.estimatedRevenue &&
        req.body.estimatedRevenue != opportunity.estimatedRevenue
      ) {
        update.estimatedRevenue = req.body.estimatedRevenue;
      }

      if (
        req.body.estimationDate &&
        req.body.estimationDate != opportunity.estimationDate
      ) {
        update.estimationDate = req.body.estimationDate;
      }

      if (
        req.body.source &&
        req.body.source !=
          (opportunity.source ? opportunity.source._id : undefined)
      ) {
        update.source = req.body.source;
      }

      if (req.body.description != opportunity.description) {
        update.description = req.body.description;
      }

      if (req.body.owner && req.body.owner != opportunity.owner) {
        update.owner = req.body.owner;
      }

      if (req.body.probability != opportunity.probability) {
        update.probability = req.body.probability;
      }

      if (req.body.status && req.body.status != opportunity.status) {
        update.status = req.body.status;
      }

      if (Object.keys(update).length > 0) {
        await Opportunity.update(opportunity._id, update);

        if (
          Object.keys(update).includes("actualRevenue") &&
          opportunity.closeStatus === "won"
        ) {
          await getAnnualRevenue(
            opportunity.account._id,
            res.locals.user.organization
          );
        }
      }

      let requestedContacts = req.body.contacts;

      if (requestedContacts) {
        const contacts = await OpportunityContact.findAll({
          opportunity: req.params.opportunityId,
        });

        if (contacts.length > 0) {
          let deletedIds = [];

          contacts.forEach((contact) => {
            let getIndex = requestedContacts.findIndex(
              (x) => x == contact.contact._id
            );
            if (getIndex > -1) {
              requestedContacts.splice(getIndex, 1);
            } else {
              deletedIds.push({ _id: contact._id });
            }
          });

          if (deletedIds.length > 0) {
            await OpportunityContact.updateMany(
              { $or: deletedIds },
              { $set: { isDeleted: true, updatedBy: res.locals.user._id } }
            );
          }
        }

        if (requestedContacts.length > 0) {
          requestedContacts = requestedContacts.map((contact) => {
            return {
              opportunity: opportunity._id,
              contact,
            };
          });
          await OpportunityContact.insertMany(requestedContacts);
        }
      }

      if (req.body.stage) {
        if (req.body.stage != opportunity.stage._id) {
          await OpportunityStageHistory.create({
            opportunity: opportunity._id,
            stage: req.body.stage,
            lostReason: req.body.reason,
            closeStatus: req.body.status ? req.body.status : undefined,
            createdBy: res.locals.user._id,
          });
        } else {
          if (opportunity.stage.name == "Closed") {
            await Opportunity.update(opportunity._id, {
              closeStatus: req.body.status,
            });

            const history = await OpportunityStageHistory.findOne({
              opportunity: opportunity._id,
              stage: opportunity.stage._id,
            });

            if (!history) {
              await OpportunityStageHistory.create({
                opportunity: opportunity._id,
                stage: req.body.stage,
                lostReason: req.body.reason,
                closeStatus: req.body.status ? req.body.status : undefined,
                createdBy: res.locals.user._id,
              });
            } else if (history.closeStatus != req.body.status) {
              await OpportunityStageHistory.create({
                opportunity: opportunity._id,
                stage: req.body.stage,
                lostReason: req.body.reason,
                closeStatus: req.body.status ? req.body.status : undefined,
                createdBy: res.locals.user._id,
              });
            } else {
              if (history.closeStatus == "lost") {
                if (history.lostReason._id != req.body.reason) {
                  await OpportunityStageHistory.create({
                    opportunity: opportunity._id,
                    stage: req.body.stage,
                    lostReason: req.body.reason,
                    closeStatus: req.body.status ? req.body.status : undefined,
                    createdBy: res.locals.user._id,
                  });
                }
              }
            }
          }
        }
      }

      res.response = { _id: opportunity._id, name: opportunity.name };
      const stage = await OpportunityStage.findOne({ _id: req.body.stage });
      res.sender = {
        opportunity: opportunity,
        opportunityStage: stage,
      };

      next();
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  deleteMany: async (req, res) => {
    try {
      if (!Array.isArray(req.body.opportunities)) {
        createResponse(res, 400);
        return;
      }

      let opportunities = req.body.opportunities.map((opportunity) => {
        return { _id: opportunity };
      });

      //get areas & sectors
      let allOpportunity = await Opportunity.findAll({
        _id: { $in: req.body.opportunities },
      });

      let areas = [];
      let sectors = [];

      allOpportunity.forEach((x) => {
        x.areas.forEach((y) => {
          areas.push(y);
        });
        x.sectors.forEach((y) => {
          sectors.push(y);
        });
      });

      await Opportunity.updateMany(
        { $or: opportunities },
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
  changeStage: async (req, res) => {
    try {
      if (!Array.isArray(req.body.opportunities)) {
        createResponse(res, 400);
        return;
      }

      let opportunities = req.body.opportunities.map((opportunity) => {
        return { _id: opportunity };
      });

      await Opportunity.updateMany(
        { $or: opportunities },
        { $set: { stage: req.body.stage, updatedBy: res.locals.user._id } }
      );

      let stageHistories = opportunities.map((opportunityId) => {
        let history = {
          opportunity: opportunityId,
          stage: req.body.stage,
          lostReason: req.body.reason,
          closeStatus: req.body.status,
          createdBy: res.locals.user._id,
        };

        return history;
      });

      await OpportunityStageHistory.createMany(stageHistories);

      createResponse(res, 200);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  changeOwner: async (req, res, next) => {
    try {
      if (!Array.isArray(req.body.opportunities)) {
        createResponse(res, 400);
        return;
      }

      //check owner
      const owner = await getUserData({
        userId: req.body.owner,
      });

      if (owner && owner.code !== "200") {
        createResponse(res, 404, { message: errorMessage.userNotFound });
        return;
      }

      const opportunities = req.body.opportunities.map((opportunityId) => {
        return { _id: opportunityId };
      });

      let opportunitiesData = [];
      for (const opportunityData of opportunities) {
        const opportunities = await Opportunity.findOne({
          _id: opportunityData._id,
        });
        opportunitiesData.push(opportunities);
      }

      await Opportunity.updateMany(
        { $or: opportunities },
        { $set: { owner: req.body.owner, updatedBy: res.locals.user._id } }
      );

      res.sender = {
        opportunities: opportunitiesData,
        owner: req.body.owner,
      };
      next();
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  changeContact: async (req, res) => {
    try {
      const contacts = await OpportunityContact.findAll({
        opportunity: req.body.opportunity,
      });

      if (!Array.isArray(req.body.contacts) || req.body.contacts.length == 0) {
        createResponse(res, 400);
        return;
      }

      let requestedContacts = req.body.contacts;

      if (contacts.length > 0) {
        let deletedIds = [];

        contacts.forEach((contact) => {
          let getIndex = requestedContacts.findIndex(
            (x) => x == contact.contact._id
          );
          if (getIndex > -1) {
            requestedContacts.splice(getIndex, 1);
          } else {
            deletedIds.push({ _id: contact._id });
          }
        });

        if (deletedIds.length > 0) {
          await OpportunityContact.updateMany(
            { $or: deletedIds },
            { $set: { isDeleted: true, updatedBy: res.locals.user._id } }
          );
        }
      }

      if (requestedContacts.length > 0) {
        requestedContacts = requestedContacts.map((contact) => {
          return {
            opportunity: req.body.opportunity,
            contact,
          };
        });
        await OpportunityContact.insertMany(requestedContacts);
      }

      createResponse(res, 200);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  stageHistories: async (req, res) => {
    try {
      const stageHistories = await OpportunityStageHistory.findAll({
        opportunity: req.params.opportunityId,
      });

      createResponse(res, 200, { response: stageHistories });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
  closeApproved: async (req, res) => {
    try {
      const opportunity = await Opportunity.findOne({
        _id: req.params.opportunityId,
      });

      if (!opportunity) {
        createResponse(res, 404, { message: errorMessage.opportunityNotFound });
        return;
      }

      const products = await OpportunityProduct.findAll({
        opportunity: opportunity._id,
      });

      if (products.length > 0) {
        for (const product of products) {
          if (product.product.stock < product.qty) {
            createResponse(res, 404, {
              message: errorMessage.productOutOfStock,
              response: outStockProducts,
            });
            return;
          }
        }

        for (const product of products) {
          await Product.update(product.product._id, {
            stock: product.product.stock - product.qty,
          });
        }
      }

      await Opportunity.update(opportunity._id, {
        stage: closedStage.id,
        closingDate: new Date(),
        closeStatus: "won",
      });

      await OpportunityStageHistory.create({
        opportunity: opportunity._id,
        stage: closedStage.id,
        closeStatus: "won",
        createdBy: res.locals.user._id,
      });

      await getAnnualRevenue(opportunity.account._id, opportunity.organization);

      res.sender = {
        opportunity: opportunity,
      };
      createResponse(res, 200);
    } catch (error) {
      if (error.response && error.response.status == 404) {
        createResponse(res, 404, {
          message: { [res.locals.language]: error.response.data.message },
        });
        return;
      }
      createResponse(res, 500, { error: error });
    }
  },
  closed: async (req, res, next) => {
    const approvalParam = {
      app: "CRM",
      module: "Close Opportunity",
      stage: "Request Submitted",
      nextStage: "Waiting for manager approval",
      action: "submitted",
    };
    try {
      const opportunity = await Opportunity.findOne({
        _id: req.body.opportunity,
      });
      if (!opportunity) {
        createResponse(res, 400, { message: errorMessage.opportunityNotFound });
        return;
      }

      const products = await OpportunityProduct.findAll({
        opportunity: opportunity._id,
      });

      if (products.length > 0 && req.body.status == "won") {
        for (const product of products) {
          if (product.product.stock < product.qty) {
            createResponse(res, 404, {
              message: errorMessage.productOutOfStock,
              response: outStockProducts,
            });
            return;
          }
        }
      }

      let needApproval = false;
      let approvals = res.locals.user.approvals || [];

      if (approvals.length > 0) {
        const workflow = approvals.find(
          (approval) =>
            approval.app == approvalParam.app &&
            approvalParam.module == approval.module
        );
        needApproval = workflow ? workflow.isActive : false;
      }

      if (req.body.status == "won" && needApproval && res.locals.user.manager) {
        let owner = await getUserData({
          userId: opportunity.owner,
        });

        opportunity.owner = {
          _id: owner.response._id,
          name: owner.response.name,
        };

        let body = {
          document: opportunity._id,
          data: {
            name: opportunity.name,
            account: opportunity.account,
            closingDate: new Date(),
            quote: opportunity.quote,
            owner: opportunity.owner,
            estimationDate: opportunity.estimationDate,
          },
          workflow: {
            app: approvalParam.app,
            module: approvalParam.module,
          },
          requestor: res.locals.user._id,
          stage: approvalParam.nextStage,
          actions: [
            {
              stage: approvalParam.stage,
              nextStage: approvalParam.nextStage,
              user: res.locals.user._id,
              action: approvalParam.action,
              actionBy: res.locals.user._id,
              isActive: false,
              isComplete: true,
            },
            {
              stage: approvalParam.nextStage,
              user: res.locals.user.manager,
            },
          ],
        };
        let approval = await submitRequest(body);

        res.response = {
          response: approval,
        };

        createResponse(res, 200, {
          response: approval,
        });

        return;
      }

      if (req.body.status == "won") {
        for (const product of products) {
          await Product.update(product.product._id, {
            stock: product.product.stock - product.qty,
          });
        }
      }

      await Opportunity.update(opportunity._id, {
        stage: req.body.stage,
        closingDate: new Date(),
        closeStatus: req.body.status,
      });

      await OpportunityStageHistory.create({
        opportunity: opportunity._id,
        stage: req.body.stage,
        lostReason: req.body.reason,
        closeStatus: req.body.status,
        createdBy: res.locals.user._id,
      });

      await getAnnualRevenue(
        opportunity.account._id,
        res.locals.user.organization
      );

      res.sender = {
        opportunity: opportunity,
        closeStatus: req.body.status,
      };
      next();
    } catch (error) {
      if (error.response && error.response.status == 404) {
        createResponse(res, 404, {
          message: { [res.locals.language]: error.response.data.message },
        });
        return;
      }
      createResponse(res, 500, { error: error });
    }
  },
  manageProduct: async (req, res, next) => {
    try {
      const { opportunityId } = req.params;

      if (!ObjectId.isValid(req.params.opportunityId) || !opportunityId) {
        createResponse(res, 400);
        return;
      }

      const opportunity = await Opportunity.findOne({ _id: opportunityId });
      if (!opportunity)
        return createResponse(res, 404, {
          messsage: errorMessage.opportunityNotFound,
        });

      const outStockProducts = [];
      const updateQuery = [];
      let deletedProducts = [];

      let opportunityProducts = await OpportunityProduct.findAll({
        opportunity: opportunityId,
      });

      let requestedProducts = req.body.products;
      // trigger isSync Quote

      if (opportunity.quote) {
        if (!ObjectId.isValid(opportunity.quote._id)) {
          createResponse(res, 400);
          return;
        }

        let triggerQuote = await triggerQuoteManageProducts(
          opportunity.quote._id,
          requestedProducts,
          res
        );
        if (triggerQuote) {
          createResponse(res, triggerQuote.code, {
            message: triggerQuote.message,
            response: triggerQuote.response,
          });
          return;
        }
      }

      if (opportunityProducts.length > 0) {
        for (const opportunityProduct of opportunityProducts) {
          let getIndex = requestedProducts.findIndex(
            (x) => x._id == opportunityProduct.product._id
          );
          if (getIndex > -1) {
            if (requestedProducts[getIndex].qty != opportunityProduct.qty) {
              // const product = await Product.findOne({
              //   _id: requestedProducts[getIndex]._id,
              // });

              // if (requestedProducts[getIndex].qty > opportunityProduct.qty) {
              //   if (product.stock < requestedProducts[getIndex].qty) {
              //     outStockProducts.push(requestedProducts);
              //     createResponse(res, 404, {
              //       message: errorMessage.productOutOfStock,
              //       response: outStockProducts,
              //     });
              //     return;
              //   }

              //   await Product.updateOne(product._id, {
              //     $inc: {
              //       stock: -(
              //         requestedProducts[getIndex].qty - opportunityProduct.qty
              //       ),
              //     },
              //   });
              // }

              // if (requestedProducts[getIndex].qty < opportunityProduct.qty) {
              //   await Product.updateOne(product._id, {
              //     $inc: {
              //       stock:
              //         opportunityProduct.qty - requestedProducts[getIndex].qty,
              //     },
              //   });
              // }

              const query = {
                updateOne: {
                  filter: {
                    opportunity: opportunityId,
                    product: requestedProducts[getIndex]._id,
                    isDeleted: false,
                  },
                  update: { $set: { qty: requestedProducts[getIndex].qty } },
                },
              };

              updateQuery.push(query);
            }

            //edit discount or sales price
            if (
              requestedProducts[getIndex].salesPrice !==
                opportunityProduct.salesPrice ||
              requestedProducts[getIndex].discount !==
                opportunityProduct.discount
            ) {
              const newTotalPrice = getTotalPrice({
                ...requestedProducts[getIndex],
                listPrice: opportunityProduct.listPrice,
              });

              await OpportunityProduct.updateOne(
                { _id: opportunityProduct._id },
                {
                  totalPrice: newTotalPrice,
                  salesPrice: requestedProducts[getIndex].salesPrice,
                  discount: requestedProducts[getIndex].discount,
                }
              );
            }

            requestedProducts.splice(getIndex, 1);
          } else {
            deletedProducts.push({
              _id: opportunityProduct._id,
              productId: opportunityProduct.product._id,
              qty: opportunityProduct.qty,
            });
          }
        }
      }

      if (requestedProducts.length > 0) {
        const insertedData = [];

        for (const requestProduct of requestedProducts) {
          const product = await Product.findOne({ _id: requestProduct._id });

          // if (product.stock < requestProduct.qty) {
          //   outStockProducts.push(requestProduct);
          //   createResponse(res, 404, {
          //     message: errorMessage.productOutOfStock,
          //     response: outStockProducts,
          //   });
          //   return;
          // }

          let insertedProduct = {
            opportunity: opportunityId,
            product: requestProduct._id,
            qty: requestProduct.qty,
            discount: requestProduct.discount || 0,
            listPrice: product.price,
          };

          if (requestProduct.salesPrice) {
            insertedProduct.salesPrice = requestProduct.salesPrice;
          }

          insertedProduct.totalPrice = getTotalPrice({
            ...requestProduct,
            listPrice: product.price,
          });
          insertedData.push(insertedProduct);
          // await Product.updateOne(requestProduct._id, {
          //   $inc: { stock: -requestProduct.qty },
          // });
        }

        await OpportunityProduct.createMany(insertedData);
      }

      if (updateQuery.length > 0) {
        await OpportunityProduct.bulkWrite(updateQuery);
      }

      if (deletedProducts.length > 0) {
        // for (const deletedProduct of deletedProducts) {
          // await Product.updateOne(deletedProduct.productId, {
          //   $inc: { stock: deletedProduct.qty },
          // });
        // }

        deletedProducts = deletedProducts.map((val) => {
          delete val["productId"];
          delete val["qty"];
          return val;
        });

        await OpportunityProduct.updateMany(
          { $or: deletedProducts },
          { $set: { isDeleted: true, updatedBy: res.locals.user._id } }
        );
      }

      opportunityProducts = await OpportunityProduct.findAll({
        opportunity: opportunityId,
      });

      let totalactualRevenue = 0;
      for (const oppoProduct of opportunityProducts) {
        oppoProduct.totalPrice = getTotalPrice(oppoProduct);
        totalactualRevenue += oppoProduct.totalPrice;
        await OpportunityProduct.updateOne(oppoProduct._id, oppoProduct);
      }

      // let actualRevenue = opportunityProducts
      //   .map((x) => x.totalPrice)
      //   .reduce((acc, val) => acc + val, 0);
      let actualRevenue = totalactualRevenue;

      await Opportunity.update(opportunityId, {
        actualRevenue,
      });

      await getAnnualRevenue(
        opportunity.account._id,
        res.locals.user.organization
      );

      let productNull = opportunityProducts
        .map((x) => x.product)
        .filter((x) => x.stock <= 20);

      res.sender = {
        products: productNull,
      };
      next();
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  validateFile: async (req, res, next) => {
    try {
      const opportunity = await Opportunity.findOne({
        _id: req.params.opportunityId,
      });
      if (!opportunity) {
        createResponse(res, 400, { message: errorMessage.opportunityNotFound });
        return;
      }
      if (req.files.fileOpportunity) {
        const file = req.files.fileOpportunity;

        params = {
          files: { $elemMatch: { title: file.name, isDeleted: false } },
        };

        let checkFileName = await Opportunity.getFileData(
          opportunity._id,
          params
        );

        if (checkFileName[0].files.length != 0) {
          createResponse(res, 400, {
            message: errorMessage.filenameAlreadyExists,
          });
          return;
        }

        if (file.size > 1000000) {
          createResponse(res, 400, { message: errorMessage.invalidFileSize });
          return;
        }

        if (
          file.mimetype !== "application/pdf" &&
          file.mimetype !== "image/png" &&
          file.mimetype !== "image/jpeg" &&
          file.mimetype !== "image/jpg"
        ) {
          createResponse(res, 400, { message: errorMessage.invalidFileFormat });
          return;
        }

        directory = `opportunity/${opportunity._id}`;
        req.body.fileOpportunity = await s3.uploadFile(
          directory,
          file.name,
          file.data
        );
        next();
      }
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  addFile: async (req, res) => {
    try {
      const opportunity = await Opportunity.findOne({
        _id: req.params.opportunityId,
      });
      if (!opportunity) {
        createResponse(res, 400, { message: errorMessage.opportunityNotFound });
        return;
      }

      size = Math.round(req.files.fileOpportunity.size / 1000);
      params = {
        title: req.files.fileOpportunity.name,
        uploadedDate: Date.now(),
        size: `${size} KB`,
      };
      await Opportunity.addFile(opportunity._id, params);

      createResponse(res, 200, { response: { _id: opportunity._id } });
      return;
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  deleteFile: async (req, res) => {
    try {
      const opportunity = await Opportunity.findOne({
        _id: req.params.opportunityId,
      });
      if (!opportunity) {
        createResponse(res, 400, { message: errorMessage.opportunityNotFound });
        return;
      }

      idFile = req.params.fileId;

      params = { $set: { "files.$.isDeleted": true } };

      await Opportunity.deleteFile(opportunity._id, idFile, params);

      createResponse(res, 200, { response: { _id: opportunity._id } });
      return;
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  downloadFile: async (req, res) => {
    try {
      const opportunity = await Opportunity.findOne({
        _id: req.params.opportunityId,
      });
      if (!opportunity) {
        createResponse(res, 400, { message: errorMessage.opportunityNotFound });
        return;
      }

      directory = `opportunity/${opportunity._id}`;
      params = {
        files: { $elemMatch: { _id: req.params.fileId, isDeleted: false } },
      };

      let fileData = await Opportunity.getFileData(opportunity._id, params);

      if (fileData[0].files.length == 0) {
        createResponse(res, 400, { message: errorMessage.fileNotFound });
        return;
      }

      let fileName = fileData[0].files[0].title;

      let file = await s3.downloadFile(directory, fileName);
      let type = await FileType.fromBuffer(file.Body);

      res.setHeader("Content-Length", file.ContentLength);
      res.setHeader("Content-Type", type.mime);
      res.setHeader("Content-Disposition", `attachment; filename=${fileName}`);
      res.setHeader("Access-Control-Expose-Headers", "X-Filename");
      res.setHeader("X-Filename", `${fileName}`);
      // res.setHeader("isBase64Encoded", true);

      // let download = file.Body.toString("base64");
      // res.send(download);
      res.send(file.Body);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  previewFile: async (req, res) => {
    try {
      const opportunity = await Opportunity.findOne({
        _id: req.params.opportunityId,
      });
      if (!opportunity) {
        createResponse(res, 400, { message: errorMessage.opportunityNotFound });
        return;
      }

      directory = `opportunity/${opportunity._id}`;
      params = {
        files: { $elemMatch: { _id: req.params.fileId, isDeleted: false } },
      };

      let fileData = await Opportunity.getFileData(opportunity._id, params);
      if (fileData[0].files.length == 0) {
        createResponse(res, 400, { message: errorMessage.fileNotFound });
        return;
      }

      let file = await s3.downloadFile(directory, fileData[0].files[0].title);

      let type = await FileType.fromBuffer(file.Body);
      let response = `data:${type.mime};base64,${file.Body.toString("base64")}`;

      createResponse(res, 200, { response: response });
      return;
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  getAllFile: async (req, res) => {
    try {
      const opportunity = await Opportunity.findOne({
        _id: req.params.opportunityId,
      });

      if (!opportunity) {
        createResponse(res, 400, { message: errorMessage.opportunityNotFound });
        return;
      }

      let filter = req.query.filter || "All";

      let options = {
        page: req.query.page ? req.query.page : 1,
        limit: req.query.limit ? req.query.limit : 10,
      };

      let response = await Opportunity.getAllFile(
        opportunity._id,
        filter,
        options
      );

      createResponse(res, 200, { response: response });
      return;
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  productList: async (req, res) => {
    try {
      const opportunity = await Opportunity.findOne({
        _id: req.params.opportunityId,
      });

      if (!opportunity) {
        createResponse(res, 404, { message: errorMessage.opportunityNotFound });
        return;
      }

      let options = {
        search: req.query.search,
        page: req.query.page ? req.query.page : 1,
        limit: req.query.limit ? req.query.limit : 10,
      };

      let opportunityProducts = await OpportunityProduct.search(
        options,
        opportunity._id
      );

      opportunity.products = opportunityProducts;

      createResponse(res, 200, { response: opportunityProducts });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
};

module.exports = opportunityController;
