const ctrl = require("../controllers/industry")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()   

    Router.use(userAuth)

    Router.route('').get(ctrl.list)

    Router.route("/industries").get(ctrl.findAll)
    
    return Router
}
