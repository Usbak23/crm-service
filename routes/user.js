const ctrl = require("../controllers/user");
const { userAuth, userMembership, userQuota } = require("../middlewares/index");

module.exports = (express) => {
  const Router = express.Router();

  Router.use(userAuth);

  Router.route("/user/list").get(ctrl.list);
  Router.route("/user/all").get(ctrl.findAll);
  Router.route("/user/managers").post(ctrl.findManagers);
  Router.route("/user/access").get(ctrl.getAccess);
  Router.route("/user/:userId").get(ctrl.getById);
  Router.route("/user/create").post(
    userMembership,
    userQuota,
    ctrl.validateInput,
    ctrl.create
  );
  Router.route("/user/edit/:userId").post(ctrl.validateInput, ctrl.update);
  Router.route("/user/delete/:userId").post(ctrl.update);
  Router.route("/user/on-boarding/:module").post(ctrl.onboarding);

  return Router;
};
