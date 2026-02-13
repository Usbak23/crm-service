module.exports = {
  apps: [
    {
      name: "arvis-crm-app",
      script: "./app.js",
      time: true,

      // Options reference: https://pm2.keymetrics.io/docs/usage/application-declaration/
      env_staging: {
        NODE_ENV: "stg",
      },
      env_production: {
        NODE_ENV: "prod",
      },
      env_remotedev: {
        NODE_ENV: 'remotedev'
    }
    },
  ],
};
