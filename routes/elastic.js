const ctrl = require("../controllers/elastic")

module.exports = (express) => {
    const Router = express.Router()

    Router.route("/tasks/list").get(ctrl.arvisApprovalTask)
    Router.route("/classifications/search-template/:classificationId").get(ctrl.arvisDocumentClassificationsTemplate)
    Router.route("/documents").get(ctrl.arvisDocument)
    Router.route("/lead/list").get(ctrl.arvisCRMLead)
    Router.route("/account/list").get(ctrl.arvisCRMAccount)
    Router.route("/contact/list").get(ctrl.arvisCRMContact)
    Router.route("/opportunity/list").get(ctrl.arvisCRMOpportunity)

    return Router
}