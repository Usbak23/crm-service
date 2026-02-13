const Lead = require("../models/lead");
const LeadStatusHistory = require("../models/leadStatusHistory");
const Account = require("../models/account");
const LeadUnqualifiedReason = require("../models/leadUnqualifiedReason");

const { createResponse, createResponseForCsv } = require("../helpers/httpResponse");
const { leadDataExample } = require("../helpers/exampleCsvFile")
const ObjectId = require("mongoose").Types.ObjectId;
const { getUserData, getUserList } = require("../helpers/getDataFromMainApp");

const errorMessage = require("../errorMessage");
const csv = require("csvtojson");

const {
  updateManyAreasAndSectorsForDelete,
  updateManyAreasAndSectorsForCreate,
} = require("../helpers/updateAreasAndSectors");
const lead = require("../routes/lead");

const convertedStatus = {
  _id: new ObjectId("60dc96f7be1df2d1c0f3e0ed"),
  name: "Converted",
};

const Industry = require("../models/industry");
const LeadRating = require("../models/leadRating");
const LeadSource = require("../models/leadSource");
const LeadStatus = require("../models/leadStatus");
const Country = require("../models/country");
const Province = require("../models/province");
const City = require("../models/city");

const leadController = {
  csvExample: (req, res) => {
    try {
      createResponseForCsv(res, {
        file: leadDataExample(),
        filename: 'Lead Example.csv'
      })
    } catch (error) {
      createResponse(res, 500, { error: error });
      return;
    }
  },
  csvPreview: async (req, res) => {
    try {
      /** Validate format helper */
      const { validatePhoneNumber } = require("../helpers/validateInput");
      const validateTotalEmployees =
        require("../helpers/validateInput").validatePositiveNumber;

      /** Static Master */
      const filterQuery = { isDeleted: false };
      const industries = await Industry.findAll(filterQuery);
      const leadStatuses = await LeadStatus.findAll(filterQuery);
      const leadRatings = await LeadRating.findAll(filterQuery);
      const leadSources = await LeadSource.findAll(filterQuery);

      /** Organization Master */ //country, province, city
      const countries = await Country.findAll(filterQuery)
      const provinces = await Province.findAll(filterQuery)
      const cities = await City.findAll(filterQuery)

      const file = req.files.csv;
      var csvData = file.data.toString("utf8");

      var documents = await csv({ delimiter: ",", trim: true }).fromString(
        csvData
      );

      let leads = [];
      let errors = [];

      for (let i = 0; i < documents.length; i++) {
        let data = documents[i];

        const industry =
          industries.filter(function (el) {
            return el.name == data["Industry"];
          })[0] || null;
        const status =
          leadStatuses.filter(function (el) {
            return el.name == data["Lead Status"];
          })[0] || null;
        const rating =
          leadRatings.filter(function (el) {
            return el.name == data["Lead Rating"];
          })[0] || null;
        const source =
          leadSources.filter(function (el) {
            return el.name == data["Lead Source"];
          })[0] || null;
        const country =
          countries.filter(function (el) {
            return el.name == data["Country"];
          })[0] || null;
        const province =
          provinces.filter(function (el) {
            return el.name == data["Province"];
          })[0] || null;
        const city =
          cities.filter(function (el) {
            return el.name == data["City"];
          })[0] || null;

        var lead = {
          name: data["Lead Name"],
          status: status,
          rating: rating,
          title: data["Lead Title"],
          source: source,
          email: data["Email"],
          phone: data["Phone"],
          country: country,
          province: province,
          city: city,
          postalCode: data["Postal Code"],
          street: data["Address Detail"],
          companyName: data["Company Name"],
          totalEmployees: data["No Of Employees"],
          industry: industry,
        };

        leads.push(lead);

        /** Error log handling */
        var error = [];
        if (!lead.status || !lead.name || !lead.companyName) {
          error.push(
            errorMessage.fieldsRequired([
              "Lead Status",
              "Lead Name",
              "Company Name",
            ]).en
          );
        }
        if (
          lead.totalEmployees &&
          !validateTotalEmployees(lead.totalEmployees)
        ) {
          error.push(errorMessage.invalidTotalEmployees.en);
        }
        if (lead.phone && !validatePhoneNumber(lead.phone)) {
          error.push(errorMessage.invalidPhoneNumber.en);
        }

        if (error.length > 0) {
          errors.push({
            row: i + 1,
            message: error,
          });
        }
      }

      createResponse(res, 200, {
        response: {
          leads: leads,
          errors: errors,
        },
      });
    } catch (error) {
      createResponse(res, 500, { error: error });
      return;
    }
  },

  inputManyValidation: async (req, res, next) => {
    try {
      if (Array.isArray(req.body)) {
        for (const item of req.body) {
          //required field
          if (
            req.route.path === "/create-many" &&
            (!item.status || !item.name || !item.companyName)
          ) {
            createResponse(res, 400, {
              message: errorMessage.fieldsRequired([
                "Lead Status",
                "Lead Name",
                "Company Name",
              ]),
            });
            return;
          }

          const { validatePhoneNumber } = require("../helpers/validateInput");
          const validateTotalEmployees =
            require("../helpers/validateInput").validatePositiveNumber;

          if (
            item.totalEmployees &&
            !validateTotalEmployees(item.totalEmployees)
          ) {
            createResponse(res, 400, {
              message: errorMessage.invalidTotalEmployees,
            });
            return;
          }

          if (item.phone && !validatePhoneNumber(item.phone)) {
            createResponse(res, 400, { message: errorMessage.invalidPhoneNumber });
            return;
          }
          next();
          return;
        } 
      }
      throw new Error('Request Body Not Valid')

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

  createMany: async (req, res) => {
    try {
      const payloads = req.body.map((item) => {
        return {
          status: item.status,
          name: item.name,
          email: item.email ? item.email : null,
          phone: item.phone ? item.phone : null,
          title: item.title ? item.title : null,
          rating: item.rating ? item.rating : null,
          source: item.source ? item.source : null,
          companyName: item.companyName,
          totalEmployees: item.totalEmployees
            ? item.totalEmployees
            : null,
          industry: item.industry ? item.industry : null,
          owner: res.locals.user._id,
          country: item.country ? item.country : null,
          province: item.province ? item.province : null,
          city: item.city ? item.city : null,
          postalCode: item.postalCode ? item.postalCode : null,
          street: item.street ? item.street : null,
          isDeleted: false,
          createdBy: res.locals.user._id,
          organization: res.locals.user.organization,
          updatedBy: res.locals.user._id,
          sectors: res.locals.sectors,
          areas: res.locals.areas,
        }
      })

      let results = await Lead.createMany(payloads)
      const response = []
      for (const result of results) {
        await updateManyAreasAndSectorsForCreate({
          sectors: result.sectors,
          areas: result.areas,
        });
  
        let newLeadStatusHistory = await LeadStatusHistory.create({
          lead: result._id,
          status: result.status,
          createdDate: new Date(),
          createdBy: res.locals.user._id,
          isDeleted: false,
        });

        response.push({
          _id: result._id,
          name: result.name
        })
      }

      createResponse(res, 200, {
        response: response,
        code: 200
      });
    } catch (error) {
      createResponse(res, 500, { error: error });
      return;
    }
  },
  list: async (req, res) => {
    try {
      let leads = await Lead.search({
        status: req.query.status,
        rating: req.query.rating,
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

      let ownerIds = leads.docs.map((x) => x.owner);
      let getOwners = await getUserList({
        userIds: ownerIds,
      });
      let owners = getOwners.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      leads.docs = leads.docs.map((x) => {
        return {
          _id: x._id,
          name: x.name,
          title: x.title,
          companyName: x.companyName,
          phone: x.phone,
          email: x.email,
          status: x.status
            ? {
                _id: x.status._id,
                name: x.status.name,
              }
            : null,
          rating: x.rating
            ? {
                _id: x.rating._id,
                name: x.rating.name,
              }
            : null,
          owner: owners[x.owner] ? owners[x.owner] : null,
          createdDate: x.createdDate,
          updatedDate: x.updatedDate,
        };
      });

      createResponse(res, 200, { response: leads });
    } catch (error) {
      if (error.response && error.response.status === 404) {
        createResponse(res, error.response.data.code, {
          message: { id: error.response.data.message },
        });
        return;
      } else {
        createResponse(res, 500, { error: error });
        return;
      }
    }
  },

  inputValidation: async (req, res, next) => {
    try {
      //required field
      if (
        req.route.path === "/create" &&
        (!req.body.status || !req.body.name || !req.body.companyName)
      ) {
        createResponse(res, 400, {
          message: errorMessage.fieldsRequired([
            "Lead Status",
            "Lead Name",
            "Company Name",
          ]),
        });
        return;
      }

      const { validatePhoneNumber } = require("../helpers/validateInput");
      const validateTotalEmployees =
        require("../helpers/validateInput").validatePositiveNumber;

      if (
        req.body.totalEmployees &&
        !validateTotalEmployees(req.body.totalEmployees)
      ) {
        createResponse(res, 400, {
          message: errorMessage.invalidTotalEmployees,
        });
        return;
      }

      if (req.body.phone && !validatePhoneNumber(req.body.phone)) {
        createResponse(res, 400, { message: errorMessage.invalidPhoneNumber });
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
      let newLead = await Lead.create({
        status: req.body.status,
        name: req.body.name,
        email: req.body.email ? req.body.email : null,
        phone: req.body.phone ? req.body.phone : null,
        title: req.body.title ? req.body.title : null,
        rating: req.body.rating ? req.body.rating : null,
        source: req.body.source ? req.body.source : null,
        companyName: req.body.companyName,
        totalEmployees: req.body.totalEmployees
          ? req.body.totalEmployees
          : null,
        industry: req.body.industry ? req.body.industry : null,
        owner: res.locals.user._id,
        country: req.body.country ? req.body.country : null,
        province: req.body.province ? req.body.province : null,
        city: req.body.city ? req.body.city : null,
        postalCode: req.body.postalCode ? req.body.postalCode : null,
        street: req.body.street ? req.body.street : null,
        isDeleted: false,
        createdBy: res.locals.user._id,
        organization: res.locals.user.organization,
        updatedBy: res.locals.user._id,
        sectors: res.locals.sectors,
        areas: res.locals.areas,
      });

      await updateManyAreasAndSectorsForCreate({
        sectors: newLead.sectors,
        areas: newLead.areas,
      });

      let newLeadStatusHistory = await LeadStatusHistory.create({
        lead: newLead._id,
        status: newLead.status,
        createdDate: new Date(),
        createdBy: res.locals.user._id,
        isDeleted: false,
      });

      createResponse(res, 200, {
        response: {
          _id: newLead._id,
          name: newLead.name,
        },
      });
    } catch (error) {
      if (error.response && error.response.status === 404) {
        createResponse(res, error.response.data.code, {
          message: { id: error.response.data.message },
        });
        return;
      } else {
        createResponse(res, 500, { error: error });
        return;
      }
    }
  },

  getById: async (req, res) => {
    try {
      const lead = await Lead.findOne({
        _id: req.params.leadId,
      });

      if (!lead) {
        createResponse(res, 404, { message: errorMessage.leadNotFound });
        return;
      }

      let owner = await getUserData({
        userId: lead.owner,
      });

      lead.owner = {
        _id: owner.response._id,
        name: owner.response.name,
      };

      createResponse(res, 200, { response: lead });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  update: async (req, res, next) => {
    try {
      let lead = await Lead.findOne({
        _id: req.params.leadId,
      });

      if (!lead) {
        createResponse(res, 404, { message: errorMessage.leadNotFound });
        return;
      }

      let update = {};

      let {
        status,
        name,
        email,
        phone,
        title,
        rating,
        source,
        companyName,
        totalEmployees,
        industry,
        owner,
        country,
        province,
        city,
        street,
        postalCode,
      } = req.body;

      if (
        status !== null &&
        status !== undefined &&
        req.body.status !== lead.status
      ) {
        update.status = req.body.status;
      }
      if (name !== null && name !== undefined && req.body.name !== lead.name) {
        update.name = req.body.name;
      }
      if (
        email !== null &&
        email !== undefined &&
        req.body.email !== lead.email
      ) {
        update.email = req.body.email;
      }
      if (
        phone !== null &&
        phone !== undefined &&
        req.body.phone !== lead.phone
      ) {
        update.phone = req.body.phone;
      }
      if (
        title !== null &&
        title !== undefined &&
        req.body.title !== lead.title
      ) {
        update.title = req.body.title;
      }
      if (
        rating !== null &&
        rating !== undefined &&
        rating != "" &&
        req.body.rating !== lead.rating
      ) {
        update.rating = req.body.rating;
      }
      if (
        source !== null &&
        source !== undefined &&
        req.body.source !== lead.source
      ) {
        update.source = req.body.source;
      }
      if (
        companyName !== null &&
        companyName !== undefined &&
        req.body.companyName !== lead.companyName
      ) {
        update.companyName = req.body.companyName;
      }
      if (
        totalEmployees !== null &&
        totalEmployees !== undefined &&
        req.body.totalEmployees !== lead.totalEmployees
      ) {
        update.totalEmployees = req.body.totalEmployees;
      }
      if (
        industry !== null &&
        industry !== undefined &&
        req.body.industry !== lead.industry
      ) {
        update.industry = req.body.industry;
      }
      if (
        owner !== null &&
        owner !== undefined &&
        req.body.owner !== lead.owner
      ) {
        update.owner = req.body.owner;
      }
      if (
        country !== null &&
        country !== undefined &&
        req.body.country !== lead.country
      ) {
        update.country = req.body.country;
      }
      if (
        province !== null &&
        province !== undefined &&
        req.body.province !== lead.province
      ) {
        update.province = req.body.province;
      }
      if (city !== null && city !== undefined && req.body.city !== lead.city) {
        update.city = req.body.city;
      }
      if (
        street !== null &&
        street !== undefined &&
        req.body.street !== lead.street
      ) {
        update.street = req.body.street;
      }
      if (
        postalCode !== null &&
        postalCode !== undefined &&
        req.body.postalCode !== lead.postalCode
      ) {
        update.postalCode = req.body.postalCode;
      }
      if (
        owner !== null &&
        owner !== undefined &&
        req.body.owner !== lead.owner
      ) {
        update.owner = req.body.owner;
      }

      if (Object.keys(update).length > 0) {
        update.updatedBy = res.locals.user._id;
        update.organization = res.locals.user.organization;
        lead = await Lead.update(lead._id, update);
      }

      if (req.body.status && req.body.status !== lead.status) {
        let newLeadStatusHistory = await LeadStatusHistory.create({
          lead: lead._id,
          status: lead.status,
          createdDate: new Date(),
          createdBy: res.locals.user._id,
          isDeleted: false,
        });
      }

      const leadStatus = await LeadStatus.findOne({ _id: lead.status });

      res.response = { _id: lead._id };
      res.sender = {
        owner: update.owner,
        lead: lead,
        leadStatus: leadStatus,
      };
      next();
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  deleteMany: async (req, res) => {
    try {
      let leads = req.body.leads.map((x) => {
        return { _id: x };
      });

      //get areas & sectors
      let allLead = await Lead.findAll({ _id: { $in: req.body.leads } });
      let areas = [];
      let sectors = [];

      allLead.forEach((x) => {
        x.areas.forEach((y) => {
          areas.push(y);
        });
        x.sectors.forEach((y) => {
          sectors.push(y);
        });
      });

      let updatedLead = await Lead.updateMany(
        { $or: leads },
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

  changeStatus: async (req, res) => {
    try {
      let leads = req.body.leads.map((x) => {
        return { _id: x };
      });

      await Lead.updateMany(
        { $or: leads },
        { $set: { status: req.body.status, updatedBy: res.locals.user._id } }
      );

      let leadStatusHistories = [];

      for (let lead of leads) {
        leadStatusHistories.push({
          lead: lead._id,
          status: req.body.status,
          createdDate: new Date(),
          createdBy: res.locals.user._id,
          isDeleted: false,
        });
      }

      await LeadStatusHistory.createMany(leadStatusHistories);

      createResponse(res, 200, { response: leadStatusHistories });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  changeRating: async (req, res) => {
    try {
      let leads = req.body.leads.map((x) => {
        return { _id: x };
      });

      let updatedLead = await Lead.updateMany(
        { $or: leads },
        { $set: { rating: req.body.rating, updatedBy: res.locals.user._id } }
      );

      createResponse(res, 200);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  changeOwner: async (req, res, next) => {
    try {
      let leads = req.body.leads.map((x) => {
        return { _id: x };
      });

      res.sender = [];
      for (const leadData of leads) {
        const leadRecord = await Lead.findOne({ _id: leadData._id });
        res.sender.push({
          previousOwner: leadRecord.owner,
          nextOwner: req.body.owner,
          lead: {
            _id: leadRecord._id,
            name: leadRecord.name,
            title: leadRecord.title,
            companyName: leadRecord.companyName,
          },
        });
      }

      let updatedLead = await Lead.updateMany(
        { $or: leads },
        { $set: { owner: req.body.owner, updatedBy: res.locals.user._id } }
      );

      next();
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  convert: async (req, res, next) => {
    try {
      const lead = await Lead.findOne({
        _id: req.params.leadId,
      });

      if (!lead) {
        createResponse(res, 404, { message: errorMessage.leadNotFound });
        return;
      }

      let update = {
        convertedDate: new Date(),
        accountName: req.body.accountName,
        contactName: req.body.contactName,
        opportunityName: req.body.opportunityName,
        status: convertedStatus._id,
      };

      let updatedLead = await Lead.update(lead._id, update);

      if (updatedLead.opportunityName) {
        updatedLead.estimationDate = req.body.estimationDate;
      }

      let convert = require("../helpers/convertLeadToAccountAndContact");

      let convertedAccountAndContact = await convert(
        updatedLead,
        res.locals.user._id,
        res.locals.user.organization,
        lead.areas,
        lead.sectors
      );

      res.sender = {
        lead: updatedLead,
      };

      next();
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
      let leads = await Lead.findAll(req.query);

      leads = leads.map((x) => {
        return {
          ...x,
          displayName: `${x.name} - ${x.companyName}`,
        };
      });

      createResponse(res, 200, { response: leads });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  addUnqualifiedReason: async (req, res) => {
    try {
      const unqualifiedStatus = {
        _id: "605838e89beca440ecd733d9",
        name: "Unqualified",
      };

      let lead = await Lead.findOne({
        _id: req.body.leadId,
      });

      if (!lead) {
        createResponse(res, 404, { message: errorMessage.leadNotFound });
        return;
      }

      const unqualifiedReason = await LeadUnqualifiedReason.findOne({
        _id: req.body.reason,
      });

      if (!unqualifiedReason) {
        createResponse(res, 404, {
          message: errorMessage.unqualifiedReasonNotFound,
        });
        return;
      }

      lead = await Lead.update(lead._id, {
        status: unqualifiedStatus._id,
      });

      await LeadStatusHistory.create({
        lead: lead._id,
        status: lead.status,
        createdBy: res.locals.user._id,
        unqualifiedReason: unqualifiedReason._id,
        createdDate: new Date(),
      });

      createResponse(res, 200);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
};

module.exports = leadController;
