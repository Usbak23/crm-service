const ctrl = require("../controllers/approval.js");
const { userAuth } = require("../middlewares/index");

module.exports = (express) => {
  const Router = express.Router();

  Router.use(userAuth);

  Router.route("/approval/activate").post(ctrl.updateApprovalStatus);

  return Router;
};
