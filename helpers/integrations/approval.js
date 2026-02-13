const config = require("../../config");
const axios = require("axios");

const appServerUrl = {
  submit: `${config.arvisApprovalAppBaseUrl}api/approval-server/web/v0/requests/submit`,
  find: `${config.arvisApprovalAppBaseUrl}api/approval-server/web/v0/requests/find`,
};

const ApprovalIntegration = {
  submitRequest: (params = {}) => {
    return new Promise(async (resolve, reject) => {
      try {
        let response = await axios.post(appServerUrl.submit, params, {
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
  findRequest: (params = {}) => {
    return new Promise(async (resolve, reject) => {
      try {
        let response = await axios.post(appServerUrl.find, params, {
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

module.exports = ApprovalIntegration;
