const config = require("../config");
const axios = require("axios");

const appServerUrl = {
  getDocument: `${config.arvisAppBaseUrl}api/web/v0/crm/document`, //post
  freeTrialRegistration: `${config.arvisAppBaseUrl}api/web/v0/crm/free-trial`,
  addOrganizationMember: `${config.arvisAppBaseUrl}api/web/v0/crm/organization/member/add`,
  sendEmail: `${config.arvisAppBaseUrl}api/web/v0/crm/email/send`,
  addHeaderFooter: `${config.arvisAppBaseUrl}api/web/v0/crm/header-footer`,
  updateApprovalStatus: `${config.arvisAppBaseUrl}api/web/v0/crm/approval-status`,
  renderPdf: `${config.arvisAppBaseUrl}api/web/v0/crm/render-pdf`,
  crmTemplate: `${config.arvisAppBaseUrl}api/web/v0/crm/template-crm`,

  /** User integration */
  getUser: `${config.arvisAppBaseUrl}api/user-server/web/v0/user-integration/user`, //post
  userAuth: `${config.arvisAppBaseUrl}api/user-server/web/v0/user-integration/user-auth`,
  getorganizationMember: `${config.arvisAppBaseUrl}api/user-server/web/v0/user-integration/organization-members`,
  getUserList: `${config.arvisAppBaseUrl}api/user-server/web/v0/user-integration/users`, //post

  /** Socket integration */
  broadcastMessage: `${config.arvisAppBaseUrl}api/socket-service/v0/broadcast-message`,
};

/** User integration development*/
if (config.env == "dev") {
  appServerUrl.getUser = `${config.arvisAppBaseUrl}api/web/v0/crm/user`;
  appServerUrl.userAuth = `${config.arvisAppBaseUrl}api/web/v0/crm/userAuth`;
  appServerUrl.getorganizationMember = `${config.arvisAppBaseUrl}api/web/v0/crm/organization/member`;
  appServerUrl.getUserList = `${config.arvisAppBaseUrl}api/web/v0/crm/user/list`;
}

const MainAppData = {
  getUserAuth: (headers) => {
    return new Promise(async (resolve, reject) => {
      try {
        let response = await axios.get(appServerUrl.userAuth, {
          headers: {
            Authorization: headers,
          },
        });
        resolve(response.data);
      } catch (error) {
        console.log(error)
        reject(error);
      }
    });
  },

  getUserData: (params = {}) => {
    return new Promise(async (resolve, reject) => {
      try {
        let response = await axios.post(appServerUrl.getUser, params, {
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

  getOrganizationMemberData: (params = {}) => {
    return new Promise(async (resolve, reject) => {
      try {
        let response = await axios.post(
          appServerUrl.getorganizationMember,
          params,
          {
            headers: {
              "x-api-key": config.mainAppApiKey,
            },
          }
        );
        resolve(response.data);
      } catch (error) {
        reject(error);
      }
    });
  },

  getUserList: (params = {}) => {
    return new Promise(async (resolve, reject) => {
      try {
        let response = await axios.post(appServerUrl.getUserList, params, {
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

  freeTrialRegistration: (params = {}) => {
    return new Promise(async (resolve, reject) => {
      try {
        let response = await axios.post(
          appServerUrl.freeTrialRegistration,
          params,
          {
            headers: {
              "x-api-key": config.mainAppApiKey,
            },
          }
        );
        resolve(response.data);
      } catch (error) {
        reject(error);
      }
    });
  },

  addOrganizationMember: (params = {}) => {
    return new Promise(async (resolve, reject) => {
      try {
        let response = await axios.post(
          appServerUrl.addOrganizationMember,
          params,
          {
            headers: {
              "x-api-key": config.mainAppApiKey,
            },
          }
        );
        resolve(response.data);
      } catch (error) {
        reject(error);
      }
    });
  },

  sendEmailInvitation: (params = {}) => {
    return new Promise(async (resolve, reject) => {
      try {
        let response = await axios.post(appServerUrl.sendEmail, params, {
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

  addHeaderFooter: (params = {}) => {
    return new Promise(async (resolve, reject) => {
      try {
        let response = await axios.post(appServerUrl.addHeaderFooter, params, {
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

  updateApprovalStatus: (params = {}) => {
    return new Promise(async (resolve, reject) => {
      try {
        let response = await axios.post(
          appServerUrl.updateApprovalStatus,
          params,
          {
            headers: {
              "x-api-key": config.mainAppApiKey,
            },
          }
        );
        resolve(response.data);
      } catch (error) {
        reject(error);
      }
    });
  },

  renderPdf: (params = {}) => {
    return new Promise(async (resolve, reject) => {
      try {
        let response = await axios.post(appServerUrl.renderPdf, params, {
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


  getCrmTemplate: (params = {}) => {
    return new Promise(async (resolve, reject) => {
      try {
        let response = await axios.post(appServerUrl.crmTemplate, params, {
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

  broadcastMessage (params = {}) {
    return new Promise(async (resolve, reject) => {
      try {
        let response = await axios.post(appServerUrl.broadcastMessage, params, {
          headers: {
            "x-api-key": config.mainAppApiKey,
          },
        });
        resolve(response.data);
      } catch (error) {
        reject(error);
      }
    });
  }
};

module.exports = MainAppData;
