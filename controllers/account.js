const Account = require("../models/account");
const Contact = require("../models/contact");

const { createResponse, createResponseForCsv } = require("../helpers/httpResponse");
const config = require("../config");
const ObjectId = require("mongoose").Types.ObjectId;
const { getUserData, getUserList } = require("../helpers/getDataFromMainApp");

const errorMessage = require("../errorMessage");
const csv = require("csvtojson");
const { accountExampleFile } = require("../helpers/exampleCsvFile")

const Industry = require("../models/industry");
const CustomerSegments = require("../models/customerSegments");
const AccountType = require("../models/accountType");
const Country = require("../models/country");
const Province = require("../models/province");
const City = require("../models/city");

const {
  updateManyAreasAndSectorsForDelete,
  updateManyAreasAndSectorsForCreate,
} = require("../helpers/updateAreasAndSectors");

const accountController = {
  csvExample: (req, res) => {
    try {
      createResponseForCsv(res, {
        file: accountExampleFile(),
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
      const customerSegments = await CustomerSegments.findAll(filterQuery);
      const accountTypes = await AccountType.findAll(filterQuery);

      /** Organization Master */
      const countries = await Country.findAll(filterQuery)
      const provinces = await Province.findAll(filterQuery)
      const cities = await City.findAll(filterQuery)

      const file = req.files.csv;
      var csvData = file.data.toString("utf8");

      var documents = await csv({ delimiter: ",", trim: true }).fromString(
        csvData
      );

      let accounts = [];
      let errors = [];

      for (let i = 0; i < documents.length; i++) {
        let data = documents[i];

        const industry =
          industries.filter(function (el) {
            return el.name == data["Industry"];
          })[0] || null;

        const type =
          accountTypes.filter(function (el) {
            return el.name == data["Account Type"];
          })[0] || null;

        const customerSegment =
          customerSegments.filter(function (el) {
            return el.name == data["Customer Segment"];
          })[0] || null;

        const officeCountry =
          countries.filter(function (el) {
            return el.name == data["Office Country"];
          })[0] || null;
        const officeProvince =
          provinces.filter(function (el) {
            return el.name == data["Office Province"];
          })[0] || null;
        const officeCity =
          cities.filter(function (el) {
            return el.name == data["Office City"];
          })[0] || null;
          const factoryCountry =
          countries.filter(function (el) {
            return el.name == data["Factory Country"];
          })[0] || null;
        const factoryProvince =
          provinces.filter(function (el) {
            return el.name == data["Factory Province"];
          })[0] || null;
        const factoryCity =
          cities.filter(function (el) {
            return el.name == data["Factory City"];
          })[0] || null;

        var account = {
          name: data["Account Name"],
          customerSegments: customerSegment,
          type: type,
          phone: data["Phone"],
          totalEmployees: data["No. of Employees"],
          industry: industry,
          description: data["Description"],
          officeCountry: officeCountry,
          officeProvince: officeProvince,
          officeCity: officeCity,
          officePostalCode: data["Office Postal Code"],
          officeStreet: data["Office Address Detail"],
          factoryCountry: factoryCountry,
          factoryProvince: factoryProvince,
          factoryCity: factoryCity,
          factoryPostalCode: data["Factory Postal Code"],
          factoryStreet: data["Factory Address Detail"],
        };

        accounts.push(account);

        /** Error log handling */
        var error = [];
        if (!account.name) {
          error.push(errorMessage.fieldsRequired(["Account name"]).en);
        }
        if (
          account.totalEmployees &&
          !validateTotalEmployees(account.totalEmployees)
        ) {
          error.push(errorMessage.invalidTotalEmployees.en);
        }
        if (account.phone && !validatePhoneNumber(account.phone)) {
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
          accounts: accounts,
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
          if (req.route.path === "/create-many" && !item.name) {
            createResponse(res, 400, {
              message: errorMessage.fieldsRequired(["Account name"]),
            });
            return;
          }

          const { validatePhoneNumber } = require("../helpers/validateInput");
          const validateTotalEmployees =
            require("../helpers/validateInput").validatePositiveNumber;

          if (item.phone && !validatePhoneNumber(item.phone)) {
            createResponse(res, 400, { message: errorMessage.invalidPhoneNumber });
            return;
          }

          if (
            item.totalEmployees &&
            !validateTotalEmployees(item.totalEmployees)
          ) {
            createResponse(res, 400, {
              message: errorMessage.invalidTotalEmployees,
            });
            return;
          }

          next();   
          return;
        }
      }
      throw new Error('Invalid body request')
    } catch (error) {
      createResponse(res, 500, { error: errror });
    }
  },
  createMany: async (req, res) => {
    try {
      const params = req.body.map(item => {
        return {
          type: item.type ? item.type : null,
          name: item.name,
          phone: item.phone ? item.phone : null,
          description: item.description ? item.description : null,
          annualRevenue: item.annualRevenue ? item.annualRevenue : null,
          totalEmployees: item.totalEmployees
            ? item.totalEmployees
            : null,
          industry: item.industry ? item.industry : null,
          owner: res.locals.user._id,
          officeCountry: item.officeCountry ? item.officeCountry : null,
          officeProvince: item.officeProvince
            ? item.officeProvince
            : null,
          officeCity: item.officeCity ? item.officeCity : null,
          officePostalCode: item.officePostalCode
            ? item.officePostalCode
            : null,
          officeStreet: item.officeStreet ? item.officeStreet : null,
          factoryCountry: item.factoryCountry
            ? item.factoryCountry
            : null,
          factoryProvince: item.factoryProvince
            ? item.factoryProvince
            : null,
          factoryCity: item.factoryCity ? item.factoryCity : null,
          factoryPostalCode: item.factoryPostalCode
            ? item.factoryPostalCode
            : null,
          factoryStreet: item.factoryStreet ? item.factoryStreet : null,
          isDeleted: false,
          createdBy: res.locals.user._id,
          organization: res.locals.user.organization,
          updatedBy: res.locals.user._id,
          sectors: res.locals.sectors,
          areas: res.locals.areas,
          customerSegments: req.body.customerSegments
            ? req.body.customerSegments
            : null,
        }
      })

      let results = await Account.createMany(params)
      let response = []
      for (const result of results) {
        await updateManyAreasAndSectorsForCreate({
          sectors: result.sectors,
          areas: result.areas,
        });

        response.push({
          _id: result._id,
          name: result.name
        })
      }
      createResponse(res, 200, { code: 200, response: response });
    } catch (error) {
      createResponse(res, 500, { error: error });
      return;
    }
  },
  list: async (req, res) => {
    try {
      let accounts = await Account.search({
        owner: req.query.owner,
        type: req.query.type,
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

      let ownerIds = accounts.docs.map((x) => x.owner);
      let getOwners = await getUserList({
        userIds: ownerIds,
      });
      let owners = getOwners.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      accounts.docs = accounts.docs.map((x) => {
        return {
          _id: x._id,
          name: x.name,
          city: x.officeCity ? x.officeCity.name : null,
          phone: x.phone,
          annualRevenue: x.annualRevenue,
          type: x.type
            ? {
                _id: x.type._id,
                name: x.type.name,
              }
            : null,
          owner: owners[x.owner] ? owners[x.owner] : null,
          customerSegments: x.customerSegments
            ? {
                _id: x.customerSegments._id,
                name: x.customerSegments.name,
              }
            : null,
          createdDate: x.createdDate,
          updatedDate: x.updatedDate,
          status: x.status || "active",
        };
      });

      createResponse(res, 200, { response: accounts });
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
      if (req.route.path === "/create" && !req.body.name) {
        createResponse(res, 400, {
          message: errorMessage.fieldsRequired(["Account name"]),
        });
        return;
      }

      const { validatePhoneNumber } = require("../helpers/validateInput");
      const validateTotalEmployees =
        require("../helpers/validateInput").validatePositiveNumber;

      if (req.body.phone && !validatePhoneNumber(req.body.phone)) {
        createResponse(res, 400, { message: errorMessage.invalidPhoneNumber });
        return;
      }

      if (
        req.body.totalEmployees &&
        !validateTotalEmployees(req.body.totalEmployees)
      ) {
        createResponse(res, 400, {
          message: errorMessage.invalidTotalEmployees,
        });
        return;
      }

      next();
    } catch (error) {
      createResponse(res, 500, { error: errror });
    }
  },

  create: async (req, res) => {
    try {
      let newAccount = await Account.create({
        type: req.body.type ? req.body.type : null,
        name: req.body.name,
        phone: req.body.phone ? req.body.phone : null,
        description: req.body.description ? req.body.description : null,
        annualRevenue: req.body.annualRevenue ? req.body.annualRevenue : null,
        totalEmployees: req.body.totalEmployees
          ? req.body.totalEmployees
          : null,
        industry: req.body.industry ? req.body.industry : null,
        owner: res.locals.user._id,
        officeCountry: req.body.officeCountry ? req.body.officeCountry : null,
        officeProvince: req.body.officeProvince
          ? req.body.officeProvince
          : null,
        officeCity: req.body.officeCity ? req.body.officeCity : null,
        officePostalCode: req.body.officePostalCode
          ? req.body.officePostalCode
          : null,
        officeStreet: req.body.officeStreet ? req.body.officeStreet : null,
        factoryCountry: req.body.factoryCountry
          ? req.body.factoryCountry
          : null,
        factoryProvince: req.body.factoryProvince
          ? req.body.factoryProvince
          : null,
        factoryCity: req.body.factoryCity ? req.body.factoryCity : null,
        factoryPostalCode: req.body.factoryPostalCode
          ? req.body.factoryPostalCode
          : null,
        factoryStreet: req.body.factoryStreet ? req.body.factoryStreet : null,
        isDeleted: false,
        createdBy: res.locals.user._id,
        organization: res.locals.user.organization,
        updatedBy: res.locals.user._id,
        sectors: res.locals.sectors,
        areas: res.locals.areas,
        customerSegments: req.body.customerSegments
          ? req.body.customerSegments
          : null,
      });

      await updateManyAreasAndSectorsForCreate({
        sectors: newAccount.sectors,
        areas: newAccount.areas,
      });

      createResponse(res, 200, {
        response: {
          _id: newAccount._id,
          name: newAccount.name,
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
      const account = await Account.findOne({
        _id: req.params.accountId,
      });

      if (!account) {
        createResponse(res, 404, { message: errorMessage.accountNotFound });
        return;
      }

      let owner = await getUserData({
        userId: account.owner,
      });

      account.owner = {
        _id: owner.response._id,
        name: owner.response.name,
      };

      createResponse(res, 200, { response: account });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  update: async (req, res) => {
    try {
      const account = await Account.findOne({
        _id: req.params.accountId,
      });

      if (!account) {
        createResponse(res, 404, { message: errorMessage.accountNotFound });
        return;
      }

      let update = {};

      let {
        type,
        name,
        phone,
        description,
        annualRevenue,
        totalEmployees,
        industry,
        owner,
        officeCity,
        officeCountry,
        officeProvince,
        officePostalCode,
        officeStreet,
        factoryCountry,
        factoryProvince,
        factoryCity,
        factoryPostalCode,
        factoryStreet,
        customerSegments,
      } = req.body;

      if (type !== null && type !== undefined && type !== account.type) {
        update.type = type ? type : null;
      }
      if (name !== null && name !== undefined && name !== account.name) {
        update.name = name;
      }
      if (phone !== null && phone !== undefined && phone !== account.phone) {
        update.phone = phone;
      }
      if (
        description !== null &&
        description !== undefined &&
        description !== account.description
      ) {
        update.description = description;
      }
      if (
        annualRevenue !== null &&
        annualRevenue !== undefined &&
        annualRevenue !== account.annualRevenue
      ) {
        update.annualRevenue = annualRevenue;
      }
      if (
        totalEmployees !== null &&
        totalEmployees !== undefined &&
        totalEmployees !== account.totalEmployees
      ) {
        update.totalEmployees = totalEmployees;
      }
      if (
        industry !== null &&
        industry !== undefined &&
        industry !== account.industry
      ) {
        update.industry = industry;
      }
      if (owner !== null && owner !== undefined && owner !== account.owner) {
        update.owner = owner;
      }
      if (
        officeCountry !== null &&
        officeCountry !== undefined &&
        officeCountry !== account.officeCountry
      ) {
        update.officeCountry = officeCountry;
      }
      if (
        officeProvince !== null &&
        officeProvince !== undefined &&
        officeProvince !== account.officeProvince
      ) {
        update.officeProvince = officeProvince;
      }
      if (
        officeCity !== null &&
        officeCity !== undefined &&
        officeCity !== account.officeCity
      ) {
        update.officeCity = officeCity;
      }
      if (
        officePostalCode !== null &&
        officePostalCode !== undefined &&
        officePostalCode !== account.officePostalCode
      ) {
        update.officePostalCode = officePostalCode;
      }
      if (
        officeStreet !== null &&
        officeStreet !== undefined &&
        officeStreet !== account.officeStreet
      ) {
        update.officeStreet = officeStreet;
      }
      if (
        factoryCountry !== null &&
        factoryCountry !== undefined &&
        factoryCountry !== account.factoryCountry
      ) {
        update.factoryCountry = factoryCountry;
      }
      if (
        factoryProvince !== null &&
        factoryProvince !== undefined &&
        factoryProvince !== account.factoryProvince
      ) {
        update.factoryProvince = factoryProvince;
      }
      if (
        factoryCity !== null &&
        factoryCity !== undefined &&
        factoryCity !== account.factoryCity
      ) {
        update.factoryCity = factoryCity;
      }
      if (
        factoryPostalCode !== null &&
        factoryPostalCode !== undefined &&
        factoryPostalCode !== account.factoryPostalCode
      ) {
        update.factoryPostalCode = factoryPostalCode;
      }
      if (
        factoryStreet !== null &&
        factoryStreet !== undefined &&
        factoryStreet !== account.factoryStreet
      ) {
        update.factoryStreet = factoryStreet;
      }

      if (
        customerSegments !== null &&
        customerSegments !== undefined &&
        customerSegments !== account.customerSegments
      ) {
        update.customerSegments = customerSegments ? customerSegments : null;
      }

      if (req.route.path === "/delete/:accountId" && !account.isDeleted) {
        update.isDeleted = true;
      }

      if (Object.keys(update).length > 0) {
        update.updatedBy = res.locals.user._id;
        update.organization = res.locals.user.organization;
        await Account.update(account._id, update);

        await updateManyAreasAndSectorsForDelete({
          sectors: account.sectors,
          areas: account.areas,
        });
      }

      createResponse(res, 200, { response: { _id: account._id } });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  findAll: async (req, res) => {
    try {
      if (req.query.contact) {
        const contact = await Contact.findOne({
          _id: req.query.contact,
        });

        if (!contact) {
          createResponse(res, 404, { message: errorMessage.contactNotFound });
          return;
        }

        req.query._id = contact.account._id;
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
      let accounts = await Account.findAll(req.query);

      let ownerIds = accounts.map((x) => x.createdBy);
      let getOwners = await getUserList({
        userIds: ownerIds,
      });

      let owners = getOwners.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      accounts = accounts.map((x) => {
        return {
          _id: x._id,
          type: x.type,
          name: x.name,
          phone: x.phone,
          city: x.officeCity,
          owner: owners[x.createdBy] ? owners[x.createdBy] : null,
          displayName: `${x.name}`,
          customerSegments: x.customerSegments,
        };
      });

      createResponse(res, 200, { response: accounts });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  changeType: async (req, res) => {
    try {
      let accounts = req.body.accounts.map((x) => {
        return { _id: x };
      });

      let updatedAccount = await Account.updateMany(
        { $or: accounts },
        { $set: { type: req.body.type, updatedBy: res.locals.user._id } }
      );

      createResponse(res, 200);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  changeCustomerSegments: async (req, res) => {
    try {
      let accounts = req.body.accounts.map((x) => {
        return { _id: x };
      });

      let updatedAccount = await Account.updateMany(
        { $or: accounts },
        {
          $set: {
            customerSegments: req.body.customerSegments,
            updatedBy: res.locals.user._id,
          },
        }
      );

      createResponse(res, 200);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
};

module.exports = accountController;
