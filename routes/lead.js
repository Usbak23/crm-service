const ctrl = require("../controllers/lead");
const ctrlLeadStatusHistory = require("../controllers/leadStatusHistory");
const {
  userAuth,
  userAreasAndSectors,
  userAccess,
} = require("../middlewares/index");
const notif = require("../helpers/notifications/modules/lead");
const { userManager } = require("../middlewares/userHierarchy.js");
//const fileMiddleware = require("../middlewares/fileUpload");

module.exports = (express) => {
  const Router = express.Router();

  Router.use(userAuth);
  Router.use(userAccess("Lead"));

  Router.route("/list").get(userAreasAndSectors, ctrl.list);
  Router.route("/all").get(userAreasAndSectors, ctrl.findAll);
  Router.route("/csv-example").get(ctrl.csvExample)
  Router.route("/:leadId").get(ctrl.getById);
  Router.route("/create").post(
    userAreasAndSectors,
    ctrl.inputValidation,
    ctrl.create
  );
  Router.route("/edit/:leadId").post(
    ctrl.inputValidation,
    ctrl.update,
    notif.leadUpdated
  );
  Router.route("/delete-many").post(ctrl.deleteMany);
  Router.route("/change-status").post(ctrl.changeStatus);
  Router.route("/change-rating").post(ctrl.changeRating);
  Router.route("/change-owner").post(ctrl.changeOwner, notif.ownerChanged);
  Router.route("/convert/:leadId").post(
    userManager,
    ctrl.convert,
    notif.leadConverted
  );
  Router.route("/status-histories/:leadId").get(ctrlLeadStatusHistory.findAll);
  Router.route("/unqualified").post(ctrl.addUnqualifiedReason);
  Router.route("/upload").post(
    ctrl.csvPreview
  );
  Router.route("/create-many").post(
    ctrl.inputManyValidation,
    ctrl.createMany
  );

  return Router;
};
