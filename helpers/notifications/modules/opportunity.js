const { getUserData } = require("../../../helpers/getDataFromMainApp");
const { sendEmail, sendNotification } = require("../notification");
const template = require("../template");
const subject = require("../subject");
const { createResponse } = require("../../httpResponse");
const config = require("../../../config");
const { caseNotFound } = require("../../../errorMessage");

const formatNotificationDate = (date) => {
  return date.toLocaleString("en", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
};

const opportunityNotification = {
  opportunityCreated: async (req, res) => {
    try {
      const opportunity = res.sender.opportunity;
      const user = res.locals.user;
      const estimationDate = formatNotificationDate(opportunity.estimationDate);

      /** App Notification*/
      if (res.locals.user.manager) {
        let payloadManager = {
          template: template.opportunityCreated,
          model: {
            user: res.locals.user.manager,
            subject: subject.opportunityCreated,
            body: `${user.name} has created new opportunity with estimated close date: ${estimationDate}, ${opportunity.name}.`,
            parameter: [
              {
                _id: opportunity._id,
                module: "Opportunity",
              },
            ],
          },
        };
        await sendNotification(payloadManager);
      }

      createResponse(res, 200, { response: res.response });
    } catch (error) {
      createResponse(res, 200, { response: res.response });
    }
  },

  ownerChanged: async (req, res) => {
    try {
      const user = res.locals.user;
      const opportunities = res.sender.opportunities;

      let nextOwner = await getUserData({
        userId: res.sender.owner,
      });

      const sending = async (record) => {
        try {
          const estimationDate = formatNotificationDate(record.estimationDate);

          let previousOwner = await getUserData({
            userId: record.owner,
          });

          if (res.sender.owner != record.owner) {
            /** Send notification to previous assignee */
            /** Email notification */
            let dataEmailPreviousOwner = {
              email: previousOwner.response.emailAddress,
              template: template.opportunityChangePreviousOwner,
              model: {
                assigner_name: user.name,
                next_opportunity_owner: nextOwner.response.name,
                assignee_name: previousOwner.response.name,
                close_date_estimation: estimationDate,
                opportunity_name: record.name,
                action_url: `${config.arvisAppBaseUrl}app/crm/opportunity/${record._id}`,
              },
            };
            await sendEmail(dataEmailPreviousOwner);

            /** App notification */
            let payloadPreviousOwner = {
              template: template.opportunityChangePreviousOwner,
              model: {
                user: record.owner,
                subject: subject.opportunityChangePreviousOwner,
                body: `${user.name} has changed your opportunity to ${nextOwner.response.name} with estimated close date : ${estimationDate}, ${record.name}`,
                parameter: {
                  _id: record._id,
                  module: "Opportunity",
                },
              },
            };
            await sendNotification(payloadPreviousOwner);

            /** Send notification to next assignee */
            /** Email notification */
            let dataEmailNextOwner = {
              email: nextOwner.response.emailAddress,
              template: template.opportunityChangeNextOwner,
              model: {
                assigner_name: user.name,
                previous_opportunity_owner: previousOwner.response.name,
                assignee_name: nextOwner.response.name,
                close_date_estimation: estimationDate,
                opportunity_name: record.name,
                action_url: `${config.arvisAppBaseUrl}app/crm/opportunity/${record._id}`,
              },
            };
            await sendEmail(dataEmailNextOwner);

            /** App notification */
            let payloadNextOwner = {
              template: template.opportunityChangeNextOwner,
              model: {
                user: res.sender.owner,
                subject: subject.opportunityChangeNextOwner,
                body: `${user.name} has assigned you a new opportunity from ${previousOwner.response.name} with estimated close date : ${estimationDate}, ${record.name}`,
                parameter: {
                  _id: record._id,
                  module: "Opportunity",
                },
              },
            };
            await sendNotification(payloadNextOwner);
          }

          return true;
        } catch (error) {
          console.log(error);
          return false;
        }
      };

      for (const record of opportunities) {
        await sending(record);
      }

      createResponse(res, 200, { response: res.response });
    } catch (error) {
      createResponse(res, 200, { response: res.response });
    }
  },

  opportunityClosed: async (req, res) => {
    try {
      const opportunity = res.sender.opportunity;
      const user = res.locals.user;
      const estimationDate = formatNotificationDate(opportunity.estimationDate);

      let owner = await getUserData({
        userId: opportunity.owner,
      });

      let manager = await getUserData({
        userId: res.locals.user.manager,
      });

      /** Email notification */
      const emailNotif = async (_user) => {
        let dataEmail = {
          email: _user.emailAddress,
          template: template.opportunityClosed,
          model: {
            opportunity_owner: user.name,
            closed_status: res.sender.closeStatus,
            user_name: user.name,
            close_date_estimation: estimationDate,
            opportunity_name: opportunity.name,
            opportunity_status: "Close",
            action_url: `${config.arvisAppBaseUrl}app/crm/opportunity/${opportunity._id}`,
          },
        };
        await sendEmail(dataEmail);
      };

      await emailNotif(owner.response);
      if (res.locals.user.manager) {
        await emailNotif(manager.response);
      }

      /** App Notification*/
      const appNotif = async (_user) => {
        let payload = {
          template: template.opportunityClosed,
          model: {
            user: _user,
            subject: `New closed-${res.sender.closeStatus} opportunity`,
            body: `${user.name} has changed the Opportunity ${opportunity.name} to Close ${res.sender.closeStatus}`,
            parameter: [
              {
                _id: opportunity._id,
                module: "Opportunity",
              },
            ],
          },
        };
        await sendNotification(payload);
      };

      await appNotif(opportunity.owner);
      if (res.locals.user.manager) {
        await appNotif(res.locals.user.manager);
      }

      createResponse(res, 200, { response: res.response });
    } catch (error) {
      createResponse(res, 200, { response: res.response });
    }
  },

  opportunityUpdated: async (req, res) => {
    try {
      const user = res.locals.user;
      const opportunity = res.sender.opportunity;
      const opportunityStage = res.sender.opportunityStage;
      const estimationDate = formatNotificationDate(opportunity.estimationDate);

      let owner = await getUserData({
        userId: opportunity.owner,
      });

      /** Email Notification*/
      let dataEmail = {
        email: owner.response.emailAddress,
        template: template.opportunityUpdated,
        model: {
          user_name: user.name,
          opportunity_owner: owner.response.name,
          close_date_estimation: estimationDate,
          opportunity_name: opportunity.name,
          opportunity_stage: opportunityStage.name,
          action_url: `${config.arvisAppBaseUrl}app/crm/opportunity/${opportunity._id}`,
        },
      };
      await sendEmail(dataEmail);

      /** App Notification*/
      let payload = {
        template: template.opportunityUpdated,
        model: {
          user: opportunity.owner,
          subject: subject.opportunityUpdated,
          body: `${user.name} has changed your Opportunity Information. Please check the new changes: ${opportunity.name}`,
          parameter: [
            {
              _id: opportunity._id,
              module: "Opportunity",
            },
          ],
        },
      };
      await sendNotification(payload);

      createResponse(res, 200, { response: res.response });
    } catch (error) {
      createResponse(res, 200, { response: res.response });
    }
  },
};

module.exports = opportunityNotification;
