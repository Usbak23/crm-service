const ctrl = require("../controllers/task");
const {
  userAuth,
  userAreasAndSectors,
  userAccess,
} = require("../middlewares/index");
const notif = require("../helpers/notifications/modules/task");

module.exports = (express) => {
  const Router = express.Router();

  Router.use(userAuth);
  Router.use(userAccess("Task"));

  Router.route("/list").get(userAreasAndSectors, ctrl.list);
  Router.route("/all").get(userAreasAndSectors, ctrl.findAll);
  Router.route("/kanban-view").get(userAreasAndSectors, ctrl.findAllForKanbanView);
  Router.route("/:taskId").get(ctrl.getById);
  Router.route("/create-many").post(
    userAreasAndSectors,
    ctrl.validateInputForCreateMany,
    ctrl.createMany,
    notif.taskCreated
  );
  Router.route("/create").post(
    userAreasAndSectors,
    ctrl.validateInput,
    ctrl.create,
    notif.taskCreated
  );
  Router.route("/edit/:taskId").post(ctrl.validateInput, ctrl.update);
  Router.route("/delete/:taskId").post(ctrl.update);
  Router.route("/change-status").post(ctrl.update, notif.taskCompleted);

  return Router;
};
