const ctrl = require("../controllers/registrationCrm")
const { userAuth, nonMemberAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()

    Router.route("/onboarding").post(userAuth, ctrl.onboarding)
    Router.route("/confirm").post(nonMemberAuth, ctrl.confirm)
    Router.route("/free-trial").post(nonMemberAuth, ctrl.freeTrial)

    return Router
}