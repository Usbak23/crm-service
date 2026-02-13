const ctrl = require("../controllers/contact")
const { userAuth, userAreasAndSectors, userAccess } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()

    Router.use(userAuth)
    Router.use(userAccess("Contact"))


    Router.route("/list").get(userAreasAndSectors, ctrl.list)
    Router.route("/all").get(userAreasAndSectors, ctrl.findAll)
    Router.route("/:contactId").get(ctrl.getById)
    Router.route("/create").post(userAreasAndSectors, ctrl.validateInput, ctrl.create)
    Router.route("/edit/:contactId").post(ctrl.validateInput, ctrl.update)
    Router.route("/delete/:contactId").post(ctrl.update)
    Router.route('/change-owner').post(ctrl.changeOwner)
    Router.route('/delete-many').post(ctrl.deleteMany)
    
    return Router
}