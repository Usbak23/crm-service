const s3 = require("../services/s3");
const errorMessage = require("../errorMessage");
const { createResponse } = require("../helpers/httpResponse");

const validateFile = async (req, res, next) => {
  //   try {
  //     const opportunity = await Opportunity.findOne({
  //       _id: req.params.opportunityId,
  //     });
  //     if (!opportunity) {
  //       createResponse(res, 400, { message: errorMessage.opportunityNotFound });
  //       return;
  //     }
  //     if (req.files.fileOpportunity) {
  //       const file = req.files.fileOpportunity;
  //       const checkFileName = await Opportunity.findOne({
  //         "files.title": file.name,
  //       });
  //       if (checkFileName) {
  //         createResponse(res, 400, {
  //           message: errorMessage.filenameAlreadyExists,
  //         });
  //         return;
  //       }
  //       if (file.size > 1000000) {
  //         createResponse(res, 400, { message: errorMessage.invalidFileSize });
  //         return;
  //       }
  //       if (
  //         file.mimetype !== "application/pdf" &&
  //         file.mimetype !== "image/png" &&
  //         file.mimetype !== "image/jpeg" &&
  //         file.mimetype !== "image/jpg"
  //       ) {
  //         createResponse(res, 400, { message: errorMessage.invalidFileFormat });
  //         return;
  //       }
  //       directory = `opportunity/${opportunity._id}`;
  //       req.body.fileOpportunity = await s3.uploadFile(
  //         directory,
  //         file.name,
  //         file.data
  //       );
  //       next();
  //     }
  //   } catch (error) {
  //     createResponse(res, 500, { error: error });
  //   }
};

const validateLogo = async (req, res, next) => {
  try {
    if (!req.files.logo) {
      createResponse(res, 400, { message: errorMessage.fileNotFound });
      return;
    }

    let logo = req.files.logo;

    if (logo.size > 120000) {
      createResponse(res, 400, { message: errorMessage.invalidLogoSize });
      return;
    }

    if (
      logo.mimetype !== "image/png" &&
      logo.mimetype !== "image/jpeg" &&
      logo.mimetype !== "image/jpg"
    ) {
      createResponse(res, 400, { message: errorMessage.invalidLogoFormat });
      return;
    }

    let directory = `quotation-template/${res.locals.user.organization}`;
    let name = `logo.${logo.name.split(".").pop()}`;

    await s3.uploadFile(directory, name, logo.data);
    next();
  } catch (error) {
    createResponse(res, 500, { error: error });
  }
};


const validateWatermark = async (req, res, next) => {
  try {
    if (!req.files.watermark) {
      createResponse(res, 400, { message: errorMessage.fileNotFound });
      return;
    }

    let watermark = req.files.watermark;

    if (watermark.size > 1000000) {
      createResponse(res, 400, { message: errorMessage.invalidWatermarkSize });
      return;
    }

    if (
      watermark.mimetype !== "image/png" &&
      watermark.mimetype !== "image/jpeg" &&
      watermark.mimetype !== "image/jpg"
    ) {
      createResponse(res, 400, { message: errorMessage.invalidWatermarkFormat });
      return;
    }

    let directory = `quotation-template/${res.locals.user.organization}`;
    let name = `watermark.${watermark.name.split(".").pop()}`;

    await s3.uploadFile(directory, name, watermark.data);
    next();
  } catch (error) {
    createResponse(res, 500, { error: error });
  }
};


module.exports = {
  validateFile,
  validateLogo,
  validateWatermark
};
