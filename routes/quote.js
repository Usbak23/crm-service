const ctrl = require("../controllers/quote");
const {
  userAuth,
  userAreasAndSectors,
  userAccess,
} = require("../middlewares/index");

module.exports = (express) => {
  const Router = express.Router();

  Router.use(userAuth);
  Router.use(userAccess("Quote"));

  Router.route("/list").get(userAreasAndSectors, ctrl.list);
  Router.route("/all").get(userAreasAndSectors, ctrl.findAll);
  Router.route("/create").post(
    userAreasAndSectors,
    ctrl.inputValidation,
    ctrl.create
  );
  Router.route("/template/list").get(ctrl.crmTemplate);
  Router.route("/:quoteId").get(ctrl.getById);
  Router.route("/products/:quoteId").get(userAreasAndSectors, ctrl.listProduct);
  Router.route("/edit/:quoteId").post(ctrl.inputValidation, ctrl.update);
  Router.route("/delete/:quoteId").post(ctrl.update);
  Router.route("/manage-products/:quoteId").post(ctrl.manageProduct);
  Router.route("/change-status").post(ctrl.changeStatus);
  Router.route("/change-owner").post(ctrl.changeOwner);
  Router.route("/download/:quoteId").post(ctrl.downloadQuote);
  Router.route("/sync").post(ctrl.syncQuote);
  Router.route("/additional-info/:quoteId").get(ctrl.additionalInfo);

  
  return Router;
};
