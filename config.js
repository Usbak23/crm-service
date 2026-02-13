const env = process.env.NODE_ENV || "dev";
require("dotenv").config();

const dev = {
  env: "dev",
  envSwagger: "dev",
  appPort: process.env.DEV_APP_PORT || 5002,
  debugMode: "true",
  appCors: "*",
  arvisAppBaseUrl:
    process.env.DEV_ARVIS_APP_BASE_URL || "https://www.arvis-dev.online/",
  arvisApprovalAppBaseUrl:
    process.env.DEV_ARVIS_APPROVAL_APP_BASE_URL ||
    "https://www.arvis-dev.online/",
  mongoDbUri:
    process.env.DEV_MONGODB_URI || "mongodb://localhost:27017/arvisCRMDB",
  mongoDbSeedUri:
    process.env.DEV_MONGODB_URI || "mongodb://localhost:27017/arvisCRMDB",
  mongoDbConnectionPool: process.env.DEV_MONGODB_CONNECTION_POOL || 5,
  postmarkApiToken: process.env.DEV_POSTMARK_API_TOKEN,
  disableAppServer: process.env.DEV_DISABLE_APP_SERVER || "false",
  mainAppApiKey: process.env.DEV_MAIN_APP_API_KEY,
  sentryUrl: process.env.DEV_SENTRY_URL,
  envSentry: "dev",
  elasticApiKey:
    process.env.DEV_ELASTIC_API_KEY || "private-jorsoyfwb9j13s9g7xkrcz9j",
  elasticBaseUrl:
    process.env.DEV_ELASTIC_BASE_URL ||
    "https://arvis-crm-product.ent.ap-southeast-1.aws.found.io/api/as/v1/",
  postmarkDefaultSenderEmail:
    process.env.DEV_POSTMARK_DEFAULT_SENDER_EMAIL || "info@arvis-app.com",
  enableNotification:
    (process.env.DEV_ENABLE_NOTIFICATION || "false").toLowerCase() == "true",
  smuKey: process.env.SMU_KEY || "db3a925b-75b4-4c15-a26a-307d1a91ec01",
  supportEmail: process.env.SUPPORT_EMAIL || "bd@arvis.id"
};

const remotedev = {
  env: process.env.NODE_ENV || "dev",
  envSwagger: "remotedev",
  appPort: process.env.DEV_APP_PORT || 5002,
  debugMode: "true",
  appCors: "*",
  arvisAppBaseUrl:
    process.env.DEV_ARVIS_APP_BASE_URL || "https://www.arvis-dev.online/",
  arvisApprovalAppBaseUrl:
    process.env.DEV_ARVIS_APPROVAL_APP_BASE_URL ||
    "https://www.arvis-dev.online/",
  mongoDbUri:
    process.env.DEV_MONGODB_URI || "mongodb://localhost:27017/arvisCRMDB",
  mongoDbSeedUri:
    process.env.DEV_MONGODB_URI || "mongodb://localhost:27017/arvisCRMDB",
  mongoDbConnectionPool: process.env.DEV_MONGODB_CONNECTION_POOL || 5,
  postmarkApiToken: process.env.DEV_POSTMARK_API_TOKEN,
  disableAppServer: process.env.DEV_DISABLE_APP_SERVER || "false",
  mainAppApiKey: process.env.DEV_MAIN_APP_API_KEY,
  sentryUrl: process.env.DEV_SENTRY_URL,
  envSentry: "remotedev",
  postmarkDefaultSenderEmail:
    process.env.DEV_POSTMARK_DEFAULT_SENDER_EMAIL || "info@arvis-app.com",
  enableNotification:
    (process.env.DEV_ENABLE_NOTIFICATION || "false").toLowerCase() == "true",
  smuKey: process.env.SMU_KEY || "db3a925b-75b4-4c15-a26a-307d1a91ec01",
  supportEmail: process.env.SUPPORT_EMAIL || "bd@arvis.id"
};

const stg = {
  env: "stg",
  envSwagger: "stg",
  appPort: process.env.STG_APP_PORT,
  appCors: [
    "https://www.arvis-staging.online/",
    "https://arvis-staging.online",
    "https://backoffice.arvis-staging.online/",
  ],
  arvisAppBaseUrl: process.env.STG_ARVIS_APP_BASE_URL,
  arvisApprovalAppBaseUrl:
    process.env.STG_ARVIS_APPROVAL_APP_BASE_URL ||
    "https://www.arvis-staging.online/",
  mongoDbUri: process.env.STG_MONGODB_URI,
  mongoDbConnectionPool: process.env.STG_MONGODB_CONNECTION_POOL,
  debugMode: process.env.STG_DEBUG_MODE || "true",
  postmarkApiToken: process.env.DEV_POSTMARK_API_TOKEN,
  disableAppServer: process.env.STG_DISABLE_APP_SERVER || "false",
  mainAppApiKey: process.env.STG_MAIN_APP_API_KEY,
  sentryUrl: process.env.STG_SENTRY_URL,
  envSentry: "stg",
  postmarkDefaultSenderEmail:
    process.env.STG_POSTMARK_DEFAULT_SENDER_EMAIL || "info@arvis-app.com",
  enableNotification:
    (process.env.STG_ENABLE_NOTIFICATION || "false").toLowerCase() == "true",
  smuKey: process.env.SMU_KEY || "db3a925b-75b4-4c15-a26a-307d1a91ec01",
  supportEmail: process.env.SUPPORT_EMAIL || "bd@arvis.id"
};

const prod = {
  env: "prod",
  appPort: process.env.PROD_APP_PORT,
  appCors: [
    "https://www.arvis.id/",
    "https://arvis.id",
    "https://backoffice.arvis.id/",
  ],
  arvisAppBaseUrl: process.env.PROD_ARVIS_APP_BASE_URL,
  arvisApprovalAppBaseUrl:
    process.env.PROD_ARVIS_APPROVAL_APP_BASE_URL || "https://www.arvis.id/",
  mongoDbUri: process.env.PROD_MONGODB_URI,
  mongoDbConnectionPool: process.env.PROD_MONGODB_CONNECTION_POOL,
  postmarkApiToken: process.env.DEV_POSTMARK_API_TOKEN,
  disableAppServer: process.env.PROD_DISABLE_APP_SERVER || "false",
  mainAppApiKey: process.env.PROD_MAIN_APP_API_KEY,
  sentryUrl: process.env.PROD_SENTRY_URL,
  envSentry: "prod",
  postmarkDefaultSenderEmail:
    process.env.PROD_POSTMARK_DEFAULT_SENDER_EMAIL || "info@arvis-app.com",
  enableNotification:
    (process.env.PROD_ENABLE_NOTIFICATION || "false").toLowerCase() == "true",
  smuKey: process.env.SMU_KEY || "db3a925b-75b4-4c15-a26a-307d1a91ec01",
  supportEmail: process.env.SUPPORT_EMAIL || "bd@arvis.id"
};

const config = {
  dev,
  remotedev,
  stg,
  prod,
};

module.exports = config[env];
