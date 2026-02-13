const ctrl = require("../controllers/account");
const {
  userAuth,
  userAreasAndSectors,
  userAccess,
} = require("../middlewares/index");

module.exports = (express) => {
  const Router = express.Router();

  Router.use(userAuth);
  Router.use(userAccess("Account"));

  Router.route("/list").get(userAreasAndSectors, ctrl.list);
  Router.route("/all").get(userAreasAndSectors, ctrl.findAll);
  Router.route("/csv-example").get(ctrl.csvExample)
  Router.route("/:accountId").get(ctrl.getById);
  Router.route("/create").post(
    userAreasAndSectors,
    ctrl.inputValidation,
    ctrl.create
  );
  Router.route("/edit/:accountId").post(ctrl.inputValidation, ctrl.update);
  Router.route("/delete/:accountId").post(ctrl.update);
  Router.route("/change-type").post(ctrl.changeType);
  Router.route("/change-customer-segments").post(ctrl.changeCustomerSegments);
  Router.route("/upload").post(ctrl.csvPreview);
  Router.route("/create-many").post(ctrl.inputManyValidation ,ctrl.createMany);
  return Router;
};
