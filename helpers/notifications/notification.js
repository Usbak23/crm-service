const { publishMessage } = require("../integrations/message");
const config = require("../../config");

const queue = {
  userInvitation: `notification-${config.env}-queue`,
  leadChangePreviousOwner: `notification-lead-${config.env}-queue`,
  leadChangeNextOwner: `notification-lead-${config.env}-queue`,
  leadConverted: `notification-lead-${config.env}-queue`,
  leadUpdated: `notification-lead-${config.env}-queue`,
  opportunityCreated: `notification-opportunity-${config.env}-queue`,
  opportunityChangePreviousOwner: `notification-opportunity-${config.env}-queue`,
  opportunityChangeNextOwner: `notification-opportunity-${config.env}-queue`,
  opportunityClosed: `notification-opportunity-${config.env}-queue`,
  opportunityUpdated: `notification-opportunity-${config.env}-queue`,
  taskCreated: `notification-task-${config.env}-queue`,
  taskCompleted: `notification-task-${config.env}-queue`,
  stockRemaining: `notification-product-${config.env}-queue`,
  caseCreated: `notification-case-${config.env}-queue`,
  caseOwnerChanged: `notification-case-${config.env}-queue`,
  freeTrialRequest: `notification-${config.env}-queue`,
  comment: `notification-comment-${config.env}-queue`,
};

const Notification = {
  sendEmail: async (param = {}) => {
    if (!config.enableNotification) return;

    const payload = {
      queue: queue[param.template],
      content: {
        service: "email",
        option: {
          email: param.email,
          template: param.template,
        },
        model: param.model,
      },
    };
    return await publishMessage(payload);
  },
  sendNotification: async (param = {}) => {
    if (!config.enableNotification) return;

    const payload = {
      queue: queue[param.template],
      content: {
        service: "notification",
        model: param.model,
      },
    };

    return await publishMessage(payload);
  },
};

module.exports = Notification;
