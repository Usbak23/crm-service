const ctrl = require("../controllers/case")
const { userAuth, userAreasAndSectors, userAccess } = require('../middlewares/index')
const notif = require("../helpers/notifications/modules/case");
const { userManager } = require("../middlewares/userHierarchy.js");

module.exports = (express) => {
    const Router = express.Router()   

    Router.use(userAuth)
    Router.use(userAccess("Case"))


    Router.route("/list").get(userAreasAndSectors, ctrl.list)
    Router.route("/all").get(userAreasAndSectors, ctrl.findAll)
    Router.route("/:caseId").get(ctrl.getById)
    Router.route("/create").post(userManager, userAreasAndSectors, ctrl.validationInput, ctrl.create, notif.caseCreated)
    Router.route("/edit/:caseId").post(ctrl.validationInput, ctrl.update)
    Router.route("/delete/:caseId").post(ctrl.update)
    Router.route("/change-status").post(ctrl.changeStatus)
    Router.route("/change-owner").post(ctrl.changeOwner, notif.ownerChanged)
    Router.route("/delete-many").post(ctrl.deleteMany)
        
    return Router
}
