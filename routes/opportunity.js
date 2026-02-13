const ctrl = require("../controllers/opportunity");
const {
  userAuth,
  userAreasAndSectors,
  userAccess,
} = require("../middlewares/index");
const { userManager } = require("../middlewares/userHierarchy.js");

const notif = require("../helpers/notifications/modules/opportunity");
const notifProduct = require("../helpers/notifications/modules/product");

module.exports = (express) => {
  const Router = express.Router();

  Router.use(userAuth);
  Router.use(userAccess("Opportunity"));

  Router.route("/list").get(userAreasAndSectors, ctrl.list);
  Router.route("/all").get(userAreasAndSectors, ctrl.findAll);
  Router.route("/:opportunityId").get(ctrl.getById);
  Router.route("/create").post(
    userManager,
    userAreasAndSectors,
    ctrl.validateInput,
    ctrl.create,
    notif.opportunityCreated
  );
  Router.route("/edit/:opportunityId").post(
    ctrl.validateInput,
    ctrl.update,
    notif.opportunityUpdated
  );
  Router.route("/delete/:opportunityId").post(ctrl.update);
  Router.route("/delete-many").post(ctrl.deleteMany);
  Router.route("/change-stage").post(ctrl.changeStage);
  Router.route("/change-owner").post(ctrl.changeOwner, notif.ownerChanged);
  Router.route("/opportunity-contact").post(ctrl.changeContact);
  Router.route("/stage-histories/:opportunityId").get(ctrl.stageHistories);
  Router.route("/closed").post(
    userManager,
    ctrl.closed,
    notif.opportunityClosed
  );
  Router.route("/closed-approved/:opportunityId").post(ctrl.closeApproved);
  Router.route("/manage-products/:opportunityId").post(
    ctrl.manageProduct,
    notifProduct.stockRemaining
  );
  Router.route("/upload-file/:opportunityId").post(
    ctrl.validateFile,
    ctrl.addFile
  );
  Router.route("/delete-file/:opportunityId/:fileId").post(ctrl.deleteFile);
  Router.route("/download-file/:opportunityId/:fileId").get(ctrl.downloadFile);
  Router.route("/preview-file/:opportunityId/:fileId").get(ctrl.previewFile);
  Router.route("/get-all-file/:opportunityId").get(ctrl.getAllFile);
  Router.route("/product/:opportunityId").get(ctrl.productList);

  return Router;
};
