const Country = require("../models/country");
const Province = require("../models/province");
const City = require("../models/city");

const { createResponse } = require("../helpers/httpResponse");
const { addHeaderFooter } = require("../helpers/getDataFromMainApp");

const FileType = require("file-type");
const s3 = require("../services/s3");
const errorMessage = require("../errorMessage");

const quotationTemplateController = {
  body: async (req, res) => {
    try {
      let organizationId = res.locals.user.organization;
      let updateHeaderFooter = await addHeaderFooter({
        update: "body",
        organizationId: organizationId,
        body: req.body.body,
      });
      let response = updateHeaderFooter.response;

      createResponse(res, 200);
      return;
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  footer: async (req, res) => {
    try {
      let organizationId = res.locals.user.organization;

      let findCountry = await Country.findOne({
        _id: req.body.country,
      });
      if (!findCountry) {
        createResponse(res, 404, { message: errorMessage.idCountryNotValid });
        return;
      }

      let findProvince = await Province.findOne({
        _id: req.body.province,
      });
      if (!findProvince) {
        createResponse(res, 404, { message: errorMessage.idProvinceNotValid });
        return;
      }

      let findCity = await City.findOne({
        _id: req.body.city,
      });
      if (!findCity) {
        createResponse(res, 404, { message: errorMessage.idCityNotValid });
        return;
      }

      let updateHeaderFooter = await addHeaderFooter({
        update: "footer",
        organizationId: organizationId,
        country: findCountry,
        province: findProvince,
        city: findCity,
        postalCode: req.body.postalCode,
        address: req.body.address,
      });
      let response = updateHeaderFooter.response;

      createResponse(res, 200);
      return;
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  logoDescription: async (req, res) => {
    try {
      let organizationId = res.locals.user.organization;
      let updateHeaderFooter = await addHeaderFooter({
        update: "logoDesc",
        organizationId: organizationId,
        logoDescription: req.body.logoDescription,
      });
      let response = updateHeaderFooter.response;

      createResponse(res, 200);
      return;
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  logo: async (req, res) => {
    try {
      let organizationId = res.locals.user.organization;
      let logo = `logo.${req.files.logo.name.split(".").pop()}`;
      let updateHeaderFooter = await addHeaderFooter({
        update: "logo",
        organizationId: organizationId,
        logo: logo,
      });
      let response = updateHeaderFooter.response;

      createResponse(res, 200);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  previewLogo: async (req, res) => {
    try {
      let quotationTemplate = res.locals.user.crm.quotationTemplate;
      if (quotationTemplate.header.logo == null) {
        createResponse(res, 200);
        return;
      }

      let directory = `quotation-template/${res.locals.user.organization}`;

      let file = await s3.downloadFile(directory, quotationTemplate.header.logo);

      let type = await FileType.fromBuffer(file.Body);
      let response = `data:${type.mime};base64,${file.Body.toString("base64")}`;

      createResponse(res, 200, { response: response });
      return;
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  downloadLogo: async (req, res) => {
    try {
      let quotationTemplate = res.locals.user.crm.quotationTemplate;
      if (quotationTemplate.header.logo == null) {
        createResponse(res, 404, { message: errorMessage.logoNotFound });
        return;
      }

      let directory = `quotation-template/${res.locals.user.organization}`;

      let file = await s3.downloadFile(directory, quotationTemplate.header.logo);
      let type = await FileType.fromBuffer(file.Body);

      res.setHeader("Content-Length", file.ContentLength);
      res.setHeader("Content-Type", type.mime);
      res.setHeader(
        "Content-Disposition",
        `attachment; filename=${quotationTemplate.header.logo}`
      );
      res.setHeader("Access-Control-Expose-Headers", "X-Filename");
      res.setHeader("X-Filename", `${quotationTemplate.header.logo}`);
      res.send(file.Body);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },


  watermark: async (req, res) => {
    try {
      let organizationId = res.locals.user.organization;
      let watermark = `watermark.${req.files.watermark.name.split(".").pop()}`;
      let updateHeaderFooter = await addHeaderFooter({
        update: "watermark",
        organizationId: organizationId,
        watermark: watermark,
      });
      let response = updateHeaderFooter.response;

      createResponse(res, 200);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  deleteWatermark: async (req, res) => {
    try {

      let quotationTemplate = res.locals.user.crm.quotationTemplate;
      if (quotationTemplate.header.watermark == null) {
        createResponse(res, 404, { message: errorMessage.watermarkNotFound });
        return;
      }

      let directory = `quotation-template/${res.locals.user.organization}`;

      let file = await s3.deleteFile(directory, quotationTemplate.header.watermark);

      let organizationId = res.locals.user.organization;
      let updateHeaderFooter = await addHeaderFooter({
        update: "delete watermark",
        organizationId: organizationId,
      });
      let response = updateHeaderFooter.response;
      

      createResponse(res, 200);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  previewWatermark: async (req, res) => {
    try {
      let quotationTemplate = res.locals.user.crm.quotationTemplate;
      if (quotationTemplate.header.watermark == null) {
        createResponse(res, 200);
        return;
      }

      let directory = `quotation-template/${res.locals.user.organization}`;

      let file = await s3.downloadFile(directory, quotationTemplate.header.watermark);

      let type = await FileType.fromBuffer(file.Body);
      let response = `data:${type.mime};base64,${file.Body.toString("base64")}`;

      createResponse(res, 200, { response: response });
      return;
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  downloadWatermark: async (req, res) => {
    try {
      let quotationTemplate = res.locals.user.crm.quotationTemplate;
      if (quotationTemplate.header.watermark == null) {
        createResponse(res, 404, { message: errorMessage.watermarkNotFound });
        return;
      }

      let directory = `quotation-template/${res.locals.user.organization}`;

      let file = await s3.downloadFile(directory, quotationTemplate.header.watermark);
      let type = await FileType.fromBuffer(file.Body);

      res.setHeader("Content-Length", file.ContentLength);
      res.setHeader("Content-Type", type.mime);
      res.setHeader(
        "Content-Disposition",
        `attachment; filename=${quotationTemplate.header.watermark}`
      );
      res.setHeader("Access-Control-Expose-Headers", "X-Filename");
      res.setHeader("X-Filename", `${quotationTemplate.header.watermark}`);
      res.send(file.Body);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  masterTemplate: async (req, res) => {
    try {
      let organizationId = res.locals.user.organization;
      let quotationTemplate = res.locals.user.crm.quotationTemplate;

      if (!quotationTemplate) {
        let setAllToNull = await addHeaderFooter({
          update: "quotation template",
          organizationId: organizationId,
          country: null,
          province: null,
          city: null,
          postalCode: null,
          address: null,
          logo: null,
          logoDescription: null,
        });
        let resp = setAllToNull.response;
        createResponse(res, 200, { response: resp });
      }

      createResponse(res, 200, { response: quotationTemplate });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },
};

module.exports = quotationTemplateController;
