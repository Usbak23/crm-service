const config = require("./config");
const express = require('express');
const fileUpload = require("express-fileupload");
const Sentry = require("@sentry/node");

const { setLanguage } = require("./middlewares/index")

if (config.envSentry !== "dev") {
    Sentry.init({ dsn: config.sentryUrl, environment: config.envSentry })
}

if (config.env == 'dev') require('./db')

const app = express();

if (config.envSentry !== "dev") { 
    app.use(Sentry.Handlers.requestHandler()) 
}

app.use(setLanguage)
app.use(fileUpload());

require('./route-web')(app, express)
require('./route-mobile')(app, express)

//test sentry
app.get("/api/crm-server/debug-sentry", function mainHandler(req, res) {
    throw new Error("My first Sentry error!");
  });

if (config.envSentry !== "dev") { 
    app.use(Sentry.Handlers.errorHandler()) 
}

//enable documentation
if (config.env !== 'prod') {
    require("./documentations/swagger/web/route")(app)
    require("./documentations/swagger/mobile/route")(app)
}

if (config.disableAppServer !== "true") {
    app.listen(config.appPort, () => {
        console.log("CRM Server is up and running on port number " + config.appPort);
    })
} else {
    console.log('Server app is disabled')
}

module.exports = app;