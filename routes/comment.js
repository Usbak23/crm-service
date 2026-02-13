const ctrl = require("../controllers/comment");
const {
  userAuth,
  userAreasAndSectors,
  userAccess,
} = require("../middlewares/index");
const notif = require("../helpers/notifications/modules/task");
const notifComment = require("../helpers/notifications/modules/comment");

module.exports = (express) => {
  const Router = express.Router();

  Router.use(userAuth);

  Router.route("/create").post(
    userAreasAndSectors,
    ctrl.validateInput,
    ctrl.create,
    notifComment.taskCommentCreated
  );

  Router.route("/list").get(
    userAreasAndSectors, 
    ctrl.validateQuery,
    ctrl.findAll
  );
  
  Router.route("/delete/:commentId").delete(ctrl.delete);
  Router.route("/update/bulk/read-by").put(ctrl.updateReadBy);
  return Router;
};