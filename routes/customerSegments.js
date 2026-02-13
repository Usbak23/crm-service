const ctrl = require("../controllers/customerSegments");
const { userAuth } = require("../middlewares/index");

module.exports = (express) => {
  const Router = express.Router();

  Router.use(userAuth);

  Router.route("").get(ctrl.list);

  Router.route("/customer-segments").get(ctrl.findAll);

  return Router;
};
