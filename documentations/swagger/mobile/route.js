const swaggerUi = require('swagger-ui-express')
const swaggerDev = require('./swagger.json')
const swaggerRemotedev = require("./swaggerRemotedev.json")
const swaggerStaging = require("./swaggerStaging.json")

//path
const leadPath = require("./path/lead.json")
const masterPath = require("./path/master.json")
const taskPath = require("./path/task.json")
const accountPath = require("./path/account.json")
const contactPath = require("./path/contact.json")
const opportunityPath = require("./path/opportunity.json")
const casePath = require("./path/case.json")
const productPath = require("./path/product.json")
const teamManagementPath = require("./path/teamManagement.json")
const dashboardPath = require("./path/dashboard.json")
const reportPath = require("./path/report.json")
const registrationCrmPath = require("./path/registrationCrm.json")
const quotationTemplatePath = require("./path/quotationTemplate.json")
const quotePath = require("./path/quote.json")
const commentPath = require("./path/comment.json");

const config = require('../../../config')

module.exports = (app) => {
  app.use('/api/crm-server/mobile/docs', (req, res, next) => {
    const paths = {
      ...dashboardPath,
      ...reportPath,
      ...leadPath,
      ...masterPath,
      ...taskPath,
      ...accountPath,
      ...contactPath,
      ...opportunityPath,
      ...casePath,
      ...productPath,
      ...teamManagementPath,
      ...registrationCrmPath,
      ...quotationTemplatePath,
      ...quotePath,
      ...commentPath,
     }
    
    if (config.envSwagger === "dev") {
      swaggerDev.paths = paths;
      req.swaggerDoc = swaggerDev
    } else if (config.envSwagger === "remotedev") {
      swaggerRemotedev.paths = paths;
      req.swaggerDoc = swaggerRemotedev
    }
    else {
      swaggerStaging.paths = paths;
      req.swaggerDoc = swaggerStaging
    }
    next()
  }, swaggerUi.serve, swaggerUi.setup())
}
