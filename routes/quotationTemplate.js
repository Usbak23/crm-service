const ctrl = require("../controllers/quotationTemplate.js");
const { validateLogo,validateWatermark } = require("../helpers/validateFile");
const { userAuth } = require("../middlewares/index");

module.exports = (express) => {
  const Router = express.Router();

  Router.use(userAuth);

  Router.route("/body").post(ctrl.body);
  Router.route("/footer").post(ctrl.footer);
  Router.route("/logo-description").post(ctrl.logoDescription);
  Router.route("/logo").post(validateLogo, ctrl.logo);
  Router.route("/preview-logo").get(ctrl.previewLogo);
  Router.route("/download-logo").get(ctrl.downloadLogo);
  Router.route("/watermark").post(validateWatermark, ctrl.watermark);
  Router.route("/preview-watermark").get(ctrl.previewWatermark);
  Router.route("/download-watermark").get(ctrl.downloadWatermark);
  Router.route("/delete-watermark").post(ctrl.deleteWatermark);
  Router.route("/master").get(ctrl.masterTemplate);

  return Router;
};
