const Quote = require("../models/quote");
const Product = require("../models/product");
const QuoteProduct = require("../models/quoteProduct");
const Opportunity = require("../models/opportunity");
const OpportunityProduct = require("../models/opportunityProduct");
const { createResponse } = require("../helpers/httpResponse");
const { getUserData, getUserList, getCrmTemplate } = require("../helpers/getDataFromMainApp");
const errorMessage = require("../errorMessage");
const ObjectId = require("mongoose").Types.ObjectId;
const {
  updateManyAreasAndSectorsForDelete,
  updateManyAreasAndSectorsForCreate,
} = require("../helpers/updateAreasAndSectors");
const s3 = require("../services/s3");
const FileType = require("file-type");
const { renderPdf } = require("../helpers/getDataFromMainApp");

const {
  triggerOppoutunityManageProducts,
} = require("../helpers/triggerManageProduct");


const quoteController = {
  list: async (req, res) => {
    try {
      let fieldsToSort = [
        "opportunity.name",
        "-opportunity.name",
        "number",
        "-number",
        "name",
        "-name",
        "totalPrice",
        "-totalPrice",
      ];

      if (req.query.sortBy && !fieldsToSort.includes(req.query.sortBy)) {
        createResponse(res, 400, {
          message: errorMessage.fieldsToSort(fieldsToSort),
        });
        return;
      }

      let quotes = await Quote.search({
        owner: req.query.owner,
        status: req.query.status,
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

      let ownerIds = quotes.docs.map((x) => x.owner);
      let getOwners = await getUserList({
        userIds: ownerIds,
      });
      let owners = getOwners.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      quotes.docs = quotes.docs.map((x) => {
        return {
          _id: x._id,
          number: x.number,
          name: x.name,
          opportunity: x.opportunity
            ? {
                _id: x.opportunity._id,
                name: x.opportunity.name,
              }
            : null,
          status: x.status
            ? {
                _id: x.status._id,
                name: x.status.name,
              }
            : null,
          totalPrice: x.totalPrice,
          grandTotal: x.grandTotal,
          owner: owners[x.owner] ? owners[x.owner] : null,
          customerSegments: x.customerSegments,
          createdDate: x.createdDate,
          updatedDate: x.updatedDate,
        };
      });

      createResponse(res, 200, { response: quotes });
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

  listProduct: async (req, res) => {
    try {
      const quote = await Quote.findOne({
        _id: req.params.quoteId,
      });

      if (!quote) {
        createResponse(res, 404, { message: errorMessage.quoteNotFound });
        return;
      }

      let quoteProducts = await QuoteProduct.search(
        {
          search: req.query.search,
          page: req.query.page ? req.query.page : 1,
          limit: req.query.limit ? req.query.limit : 10,
          sortBy: req.query.sortBy,
        },
        quote._id
      );

      createResponse(res, 200, { response: quoteProducts });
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
      let quotes = await Quote.findAll(req.query);

      let ownerIds = quotes.map((x) => x.owner);
      let getOwners = await getUserList({
        userIds: ownerIds,
      });

      let owners = getOwners.response.reduce((acc, val) => {
        return { ...acc, [val._id]: val };
      }, {});

      quotes = quotes.map((x) => {
        return {
          _id: x._id,
          number: x.number,
          name: x.name,
          opportunity: x.opportunity,
          totalPrice: x.totalPrice,
          grandTotal: x.grandTotal,
          status: x.status,
          owner: owners[x.owner] ? owners[x.owner] : null,
        };
      });

      createResponse(res, 200, { response: quotes });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  getById: async (req, res) => {
    try {
      const quote = await Quote.findOne({
        _id: req.params.quoteId,
      });

      if (!quote) {
        createResponse(res, 404, { message: errorMessage.quoteNotFound });
        return;
      }

      let owner = await getUserData({
        userId: quote.owner,
      });

      quote.owner = {
        _id: owner.response._id,
        name: owner.response.name,
      };

      /** on going develop for product */
      let quoteProducts = await QuoteProduct.findAll({
        quote: quote._id,
      });

      if (quoteProducts.length > 0) {
        quoteProducts = quoteProducts.map((product) => {
          return {
            _id: product.product._id,
            name: product.product.name,
            price: product.listPrice,
            code: product.product.code,
            qty: product.qty,
            salesPrice: product.salesPrice,
            discount: product.discount,
            totalPrice: product.totalPrice,
          };
        });
      }

      quote.products = quoteProducts;

      // set isSync
      let isSync = await Opportunity.findOne({ quote: quote._id });
      if (isSync) quote.isSync = true;
      else quote.isSync = false;

      createResponse(res, 200, { response: quote });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  inputValidation: async (req, res, next) => {
    try {
      //required field
      if (
        req.route.path === "/create" &&
        (!req.body.name ||
          !req.body.status ||
          !req.body.contact ||
          !req.body.approvedBy)
      ) {
        createResponse(res, 400, {
          message: errorMessage.fieldsRequired([
            "Quote name",
            "Status",
            "Contact name",
            "Approved By",
          ]),
        });
        return;
      }

      const { validatePhoneNumber } = require("../helpers/validateInput");

      if (
        req.body.phone &&
        (!validatePhoneNumber(req.body.phone) ||
          !validatePhoneNumber(req.body.phoneApprover) ||
          !validatePhoneNumber(req.body.phonePIC))
      ) {
        createResponse(res, 400, { message: errorMessage.invalidPhoneNumber });
        return;
      }

      next();
    } catch (error) {
      createResponse(res, 500, { error: errror });
    }
  },

  create: async (req, res) => {
    try {
      /** GET OPPORTUNITY REVENUE AND COUNTING */
      let opportunity = await Opportunity.findOne({
        _id: req.body.opportunity,
      });

      if (!opportunity) {
        createResponse(res, 404, { message: errorMessage.opportunityNotFound });
        return;
      }

      /** CREATE RUNNING NUMBER */
      const fullQuoteNumber = await getNumberGenerate(
        res.locals.user.organization
      );

      // check quote
      let quoteData = await Quote.findAll({
        opportunity: req.body.opportunity,
        isDeleted: false,
      });

      /** INSERT QUOTE */
      let newQuote = await Quote.create({
        number: fullQuoteNumber,
        opportunity: req.body.opportunity,
        name: req.body.name,
        status: req.body.status,
        description: req.body.description ? req.body.description : null,
        expirationDate: req.body.expirationDate
          ? req.body.expirationDate
          : null,
        contact: req.body.contact,
        email: req.body.email ? req.body.email : null,
        phone: req.body.phone ? req.body.phone : null,
        tax: req.body.tax ? req.body.tax : 0,
        discount: req.body.discount ? req.body.discount : 0,
        discountPercentage: req.body.discountPercentage
          ? req.body.discountPercentage
          : 0,
        // set totalPrice and grandTotal  = 0  , before get from function getActualRevenue arg1 = get from opportunity actualRevenue
        totalPrice: 0,
        grandTotal: 0,
        owner: res.locals.user._id,
        phonePIC: req.body.phonePIC ? req.body.phonePIC : null,
        approvedBy: req.body.approvedBy ? req.body.approvedBy : null,
        phoneApprover: req.body.phoneApprover ? req.body.phoneApprover : null,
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
      });

      await updateManyAreasAndSectorsForCreate({
        sectors: newQuote.sectors,
        areas: newQuote.areas,
      });

      /** FIND AND INSERT QUOTE PRODUCTS BASED ON OPPORTUNITY PRODUCTS */

      // if quote length is 1 , get product from opportunity
      if (quoteData.length == 0) {
        let opportunityProducts = await OpportunityProduct.findAll({
          opportunity: newQuote.opportunity,
        });

        let totalPrice = 0;
        if (opportunityProducts.length > 0) {
          const quoteProducts = [];

          for (const product of opportunityProducts) {
            let quoteProduct = {
              quote: newQuote._id,
              product: product.product,
              qty: product.qty,
              listPrice: product.listPrice,
              discount: product.discount || 0,
              salesPrice: product.salesPrice,
              totalPrice: product.totalPrice,
            };

            totalPrice += product.totalPrice;

            quoteProducts.push(quoteProduct);
          }

          await QuoteProduct.createMany(quoteProducts);
        }

        // get ammount totalPrice, grandTotal, actualRevenue
        let ammountOpportunity = {};
        ammountOpportunity = getActualRevenue(totalPrice, {
          discount: req.body.discount || 0,
          tax: req.body.tax || 0,
        });

        // quote update totalPrice and grandTotal
        newQuote.totalPrice = ammountOpportunity.totalPrice;
        newQuote.grandTotal = ammountOpportunity.grandTotal;
        await Quote.update(newQuote._id, newQuote);

        // sync quote and update actualRevenue
        let opportunityUpdate = {};
        opportunityUpdate.quote = newQuote._id;
        opportunityUpdate.actualRevenue = ammountOpportunity.actualRevenue;
        await Opportunity.update(opportunity._id, opportunityUpdate);
      }

      createResponse(res, 200, {
        response: {
          _id: newQuote._id,
          name: newQuote.name,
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

  update: async (req, res) => {
    try {
      const quote = await Quote.findOne({
        _id: req.params.quoteId,
      });

      if (!quote) {
        createResponse(res, 404, { message: errorMessage.quoteNotFound });
        return;
      }

      let update = {};

      let {
        name,
        status,
        description,
        contact,
        email,
        phone,
        tax,
        discount,
        discountPercentage,
        owner,
        phonePIC,
        approvedBy,
        phoneApprover,
        officeCountry,
        officeProvince,
        officeCity,
        officePostalCode,
        officeStreet,
        factoryCountry,
        factoryProvince,
        factoryCity,
        factoryPostalCode,
        factoryStreet,
        expirationDate
      } = req.body;

      const isNull = (newValue, oldValue) => {
        return (
          newValue !== null && newValue !== undefined && newValue !== oldValue
        );
      };

      const setValue = (value) => {
        return value ? value : null;
      };

      if (isNull(name, quote.name)) {
        update.name = setValue(name);
      }

      if (isNull(status, quote.status)) {
        update.status = setValue(status);
      }

      if (isNull(description, quote.description)) {
        update.description = setValue(description);
      }

      if (isNull(contact, quote.contact)) {
        update.contact = setValue(contact);
      }

      if (isNull(email, quote.email)) {
        update.email = setValue(email);
      }

      if (isNull(phone, quote.phone)) {
        update.phone = setValue(phone);
      }

      if (isNull(tax, quote.tax)) {
        update.tax = setValue(tax);
      }

      if (isNull(discount, quote.discount)) {
        update.discount = setValue(discount);
      }

      if (isNull(discountPercentage, quote.discountPercentage)) {
        update.discountPercentage = setValue(discountPercentage);
      }

      if (isNull(owner, quote.owner)) {
        update.owner = setValue(owner);
      }

      if (isNull(phonePIC, quote.phonePIC)) {
        update.phonePIC = setValue(phonePIC);
      }

      if (isNull(approvedBy, quote.approvedBy)) {
        update.approvedBy = setValue(approvedBy);
      }

      if (isNull(phoneApprover, quote.phoneApprover)) {
        update.phoneApprover = setValue(phoneApprover);
      }

      if (isNull(officeCountry, quote.officeCountry)) {
        update.officeCountry = setValue(officeCountry);
      }

      if (isNull(officeProvince, quote.officeProvince)) {
        update.officeProvince = setValue(officeProvince);
      }

      if (isNull(officeCity, quote.officeCity)) {
        update.officeCity = setValue(officeCity);
      }

      if (isNull(officePostalCode, quote.officePostalCode)) {
        update.officePostalCode = setValue(officePostalCode);
      }

      if (isNull(officeStreet, quote.officeStreet)) {
        update.officeStreet = setValue(officeStreet);
      }

      if (isNull(factoryCountry, quote.factoryCountry)) {
        update.factoryCountry = setValue(factoryCountry);
      }

      if (isNull(factoryCity, quote.factoryCity)) {
        update.factoryCity = setValue(factoryCity);
      }

      if (isNull(factoryPostalCode, quote.factoryPostalCode)) {
        update.factoryPostalCode = setValue(factoryPostalCode);
      }

      if (isNull(factoryProvince, quote.factoryProvince)) {
        update.factoryProvince = setValue(factoryProvince);
      }

      if (isNull(factoryStreet, quote.factoryStreet)) {
        update.factoryStreet = setValue(factoryStreet);
      }

      if (isNull(expirationDate, quote.expirationDate)) {
        update.expirationDate = setValue(expirationDate);
      }

      if (req.route.path === "/delete/:quoteId" && !quote.isDeleted) {
        update.isDeleted = true;
      }

      if (Object.keys(update).length > 0) {
        update.updatedBy = res.locals.user._id;
        update.organization = res.locals.user.organization;

        // update totalPrice
        // get ammount totalPrice, grandTotal, actualRevenue
        let ammount = {};
        ammount = getActualRevenue(quote.totalPrice, {
          discount: discount || 0,
          tax: tax || 0,
        });

        // quote update totalPrice and grandTotal
        update.totalPrice = ammount.totalPrice;
        update.grandTotal = ammount.grandTotal;

        await Quote.update(quote._id, update);

        await updateManyAreasAndSectorsForDelete({
          sectors: quote.sectors,
          areas: quote.areas,
        });

        // if(isSync==true){
        //   await Opportunity.update(quote.opportunity, { quote :  quote._id});
        // }
      }

      createResponse(res, 200, { response: { _id: quote._id } });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  syncQuote: async (req, res) => {
    try {
      let { _id, isSync } = req.body;
      const quoteData = await Quote.findOne({ _id });

      if (!quoteData) {
        createResponse(res, 404, { message: errorMessage.quoteNotFound });
        return;
      }
      if (isSync == true) {
        const quoteProduct = await QuoteProduct.findAll({ quote: _id });
        let productData = [];
        for (const product of quoteProduct) {
          productData.push({
            _id: product.product._id,
            qty: product.qty,
            salesPrice: product.salesPrice,
            discount: product.discount,
          });
        }
        await Opportunity.update(quoteData.opportunity._id, { quote: _id });

        let triggerOpportunity = await triggerOppoutunityManageProducts(
          quoteData.opportunity._id,
          productData,
          res
        );
        if (triggerOpportunity) {
          createResponse(res, triggerOpportunity.code, {
            message: triggerOpportunity.message,
            response: triggerOpportunity.response,
          });
          return;
        }
      } else {
        await Opportunity.unsetQuote(quoteData.opportunity._id);
      }
      createResponse(res, 200);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  changeStatus: async (req, res) => {
    try {
      let quotes = req.body.quotes.map((x) => {
        return { _id: x };
      });

      let updatedQuote = await Quote.updateMany(
        { $or: quotes },
        { $set: { status: req.body.status, updatedBy: res.locals.user._id } }
      );

      createResponse(res, 200);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  changeOwner: async (req, res) => {
    try {
      let quotes = req.body.quotes.map((x) => {
        return { _id: x };
      });

      let updatedQuote = await Quote.updateMany(
        { $or: quotes },
        { $set: { owner: req.body.owner, updatedBy: res.locals.user._id } }
      );

      createResponse(res, 200);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  manageProduct: async (req, res) => {
    try {
      const { quoteId } = req.params;

      if (!ObjectId.isValid(req.params.quoteId) || !quoteId) {
        createResponse(res, 400);
        return;
      }

      const quote = await Quote.findOne({ _id: quoteId });
      if (!quote)
        return createResponse(res, 404, {
          messsage: errorMessage.quoteNotFound,
        });

      let quoteProducts = await QuoteProduct.findAll({
        quote: quoteId,
        isDeleted: false,
      });

      let requestedProducts = req.body.products;
      let requestedProductsforTrigger = req.body.products;

      const arrayAdd = requestedProducts.filter(
        (elem) => !quoteProducts.some(({ product }) => product._id == elem._id)
      );

      let arrayUpdate = requestedProducts.filter((elem) =>
        quoteProducts.find(({ product }) => product._id == elem._id)
      );

      let arrayDelete = quoteProducts.filter(
        ({ product }) =>
          !requestedProducts.find((elem) => product._id == elem._id)
      );

      /** INSERT */
      const newProducts = [];
      for (const product of arrayAdd) {
        const existingProduct = await Product.findOne({ _id: product._id });

        const totalPrice = getTotalPrice({
          ...product,
          listPrice: existingProduct.price,
        });

        if (!existingProduct) {
          return createResponse(res, 404, {
            messsage: errorMessage.productNotFound,
          });
        }

        let quoteProduct = {
          quote: quoteId,
          product: product._id,
          qty: product.qty,
          listPrice: existingProduct.listPrice || 0,
          discount: product.discount || 0,
          salesPrice: product.salesPrice || 0,
          totalPrice: totalPrice,
        };

        newProducts.push(quoteProduct);
      }
      await QuoteProduct.createMany(newProducts);

      /** UPDATE */
      arrayUpdate.forEach(async (element) => {
        let updateQuote = quoteProducts.find(
          ({ product }) => product._id == element._id
        );

        const totalPrice = getTotalPrice({
          ...element,
          listPrice: element.listPrice,
        });

        updateQuote.qty = element.qty;
        updateQuote.salesPrice = element.salesPrice;
        updateQuote.listPrice = element.listPrice;
        updateQuote.discount = element.discount;
        updateQuote.totalPrice = totalPrice;

        await QuoteProduct.update(updateQuote._id, updateQuote);
      });

      /** DELETE */
      arrayDelete = arrayDelete.map((x) => {
        return { _id: x._id };
      });
      if (arrayDelete.length > 0) {
        await QuoteProduct.updateMany(
          { $or: arrayDelete },
          { $set: { isDeleted: true, updatedBy: res.locals.user._id } }
        );
      }

      let opportunity = await Opportunity.findOne({ quote: quoteId });
      if (opportunity) {
        let triggerOpportunity = await triggerOppoutunityManageProducts(
          opportunity._id,
          requestedProductsforTrigger,
          res
        );
        if (triggerOpportunity) {
          createResponse(res, triggerOpportunity.code, {
            message: triggerOpportunity.message,
            response: triggerOpportunity.response,
          });
          return;
        }
      }

      quoteProducts = await QuoteProduct.findAll({
        quote: quoteId,
        isDeleted: false,
      });

      let actual = quoteProducts.reduce(
        (n, { totalPrice }) => n + totalPrice,
        0
      );


      let ammount = getActualRevenue(actual, {
        discount: quote.discount || 0,
        tax: quote.tax || 0,
      });

      await Quote.update(quoteId, {
        totalPrice: ammount.totalPrice,
        grandTotal: ammount.grandTotal,
      });

      await Opportunity.update(quote.opportunity, {
        actualRevenue: ammount.totalPrice,
      });

      

      createResponse(res, 200);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  downloadQuote: async (req, res) => {
    try {
      let findQuote = await Quote.findOne({
        _id: req.params.quoteId,
      });

      if (!findQuote) {
        createResponse(res, 404, { message: errorMessage.quoteNotFound });
        return;
      }
      //save quote template (body) form
      let updateQuote = await Quote.update(findQuote._id, {
        additionalInfo: req.body.additionalInfo,
      });

      const quote = await Quote.findOne({
        _id: updateQuote._id,
      });

      //generate pdf
      let quotationTemplate = res.locals.user.crm.quotationTemplate;
      let organizationId = res.locals.user.organization;

      let owner = await getUserData({
        userId: quote.owner,
      });

      quote.owner = {
        _id: owner.response._id,
        name: owner.response.name,
      };

      quote.subTotal = quote.totalPrice + quote.discount;

      let quoteProducts = await QuoteProduct.findAll({
        quote: quote._id,
      });

      if (quoteProducts.length > 0) {
        quoteProducts = quoteProducts.map((product) => {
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

      quote.products = quoteProducts;
      // quotationTemplate.header.logo = null;
      // quotationTemplate.header.watermark = null;
      // get logo from s3
      /*
      if (quotationTemplate?.header?.logo != null) {
        let logoName = quotationTemplate?.header?.logo;
        let logoDirectory = `quotation-template/${organizationId}`;

        let file = await s3.downloadFile(logoDirectory, logoName);
        let type = await FileType.fromBuffer(file.Body);
        quotationTemplate.header.logo = `data:${
          type.mime
        };base64,${file.Body.toString("base64")}`;


      }

      // get watermark from s3
      if (quotationTemplate?.header?.watermark != null) {
        let watermarkName = quotationTemplate?.header?.watermark;
        let watermarkDirectory = `quotation-template/${organizationId}`;
        let file = await s3.downloadFile(watermarkDirectory, watermarkName);
        let type = await FileType.fromBuffer(file.Body);
        quotationTemplate.header.watermark = `data:${
          type.mime
        };base64,${file.Body.toString("base64")}`;
      }

      */
      //initialize data for render to arvis-server
      let data = {
        header: quotationTemplate.header,
        footer: quotationTemplate.footer,
        quote: quote,
        organizationId: organizationId,
        templateId:req.body.templateId,
        isWatermark:req.body.watermark,
      };

      let render = await renderPdf(data);

      let pdf = Buffer.from(render, "base64");

      res.setHeader("Content-Length", pdf.length);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename=${quote.number}.pdf`
      );
      res.setHeader("Access-Control-Expose-Headers", "X-Filename");
      res.setHeader("X-Filename", `${quote.number}.pdf`);

      res.send(pdf);
     

    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  additionalInfo: async (req, res) => {
    try {
      const quote = await Quote.findOne({
        _id: req.params.quoteId,
      });

      if (!quote) {
        createResponse(res, 404, { message: errorMessage.quoteNotFound });
        return;
      }

      let quotationTemplate = res.locals.user.crm.quotationTemplate;

      if (!quote.additionalInfo) {
        let updateQuote = await Quote.update(quote._id, {
          additionalInfo: quotationTemplate.body,
        });
        createResponse(res, 200, { response: updateQuote.additionalInfo });
        return;
      }
      createResponse(res, 200, { response: quote.additionalInfo });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  crmTemplate: async (req, res) => {
    try {
      let render = await getCrmTemplate({ organizationId : res.locals.user.organization });
 
      createResponse(res, 200, { response: render.response });
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

};

const getActualRevenue = (actualRevenue, { discount, tax }) => {
  let ammount = {
    actualRevenue: actualRevenue ? actualRevenue : 0,
    taxAmmount: 0,
    totalPrice: 0,
    grandTotal: 0,
  };

  ammount.totalPrice = ammount.actualRevenue - discount;
  ammount.taxAmmount = tax ? (tax / 100) * ammount.totalPrice : 0;
  ammount.grandTotal = ammount.totalPrice + ammount.taxAmmount;

  return ammount;
};

// get total price
const getTotalPrice = (product = {}) => {
  const price = product.salesPrice || product.listPrice;
  const discount = product.discount || 0;
  const discounted = (100 - discount) / 100;
  const totalPrice = price * discounted * product.qty;

  return Math.round(totalPrice);
};

const getNumberGenerate = async (organization) => {
  const date = new Date();
  const todayYear = date.getFullYear().toString();
  const todayMonth = ("0" + (date.getMonth() + 1)).slice(-2);
  const todayDate = ("0" + date.getDate()).slice(-2);
  const leftTrim = `Q/${todayMonth}/${todayDate}/${todayYear}`;
  // Numbers : Q/month/date/year/number count on opportunity

  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date();
  end.setHours(23, 59, 59, 999);

  let storedQuote = await Quote.findAll({
    organization: organization,
    number: { $regex: leftTrim, $options: "i" },
    allData: true,
    createdDate: { $gte: start, $lt: end },
  });

  let fullQuoteNumber = `${leftTrim}/0000001`;
  if (storedQuote.length > 0) {
    storedQuote = storedQuote.filter((val) => val.number != undefined);
    storedQuote = storedQuote.sort((a, b) =>
      b.number.replace(`${leftTrim}/`, "")
    );
    const str = storedQuote.length + 1;
    const templateQuoteNumber = "0000000";
    const quoteNumber = templateQuoteNumber.substring(str.length) + str;

    // old generate
    // const lastQuoteNumber = parseInt(
    //   storedQuote[storedQuote.length - 1].number.replace(`${leftTrim}/`, "")
    // );
    // const nextQuoteNumber = ((lastQuoteNumber || 0) + 1).toString();
    // const quoteNumber = (templateQuoteNumber + nextQuoteNumber).slice(
    //   -templateQuoteNumber.length
    // );

    fullQuoteNumber = `${leftTrim}/${quoteNumber}`;
  }

  return fullQuoteNumber;
};

module.exports = quoteController;
