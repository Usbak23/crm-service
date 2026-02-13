const config = require("../../config");
const axios = require("axios");

const appServerUrl = {
  publish: `${config.arvisAppBaseUrl}api/web/v0/mq/publish`,
};

const MessageIntegration = {
  publishMessage: (params = {}) => {
    return new Promise(async (resolve, reject) => {
      try {
        let response = await axios.post(appServerUrl.publish, params, {
          headers: {
            "x-api-key": config.mainAppApiKey,
          },
        });
        resolve(response.data);
      } catch (error) {
        reject(error);
      }
    });
  },
};

module.exports = MessageIntegration;
