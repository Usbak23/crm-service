const ctrl = require("../controllers/leadStatusHistory")
const { userAuth } = require('../middlewares/index')

module.exports = (express) => {
    const Router = express.Router()

    Router.use(userAuth)

    return Router
}