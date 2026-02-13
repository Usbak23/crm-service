const { getUserData } = require("../../../helpers/getDataFromMainApp");
const { sendEmail, sendNotification } = require("../notification");
const template = require("../template");
const subject = require("../subject");
const { createResponse } = require("../../httpResponse");
const config = require("../../../config");

const leadNotification = {
  ownerChanged: async (req, res) => {
    try {
      const user = res.locals.user;

      const sending = async (record) => {
        try {
          let previousOwner = await getUserData({
            userId: record.previousOwner,
          });
          let nextOwner = await getUserData({
            userId: record.nextOwner,
          });

          if (record.previousOwner != record.nextOwner) {
            /** Send notification to next assignee */
            /** Email notification */
            let dataEmailNextOwner = {
              email: nextOwner.response.emailAddress,
              template: template.leadChangeNextOwner,
              model: {
                assigner_name: user.name,
                previous_lead_owner: previousOwner.response.name,
                assignee_name: nextOwner.response.name,
                lead_name: record.lead.name,
                company_name: record.lead.companyName,
                action_url: `${config.arvisAppBaseUrl}app/crm/lead/${record.lead._id}`,
              },
            };
            await sendEmail(dataEmailNextOwner);

            /** App notification */
            let payloadNextOwner = {
              template: template.leadChangeNextOwner,
              model: {
                user: record.nextOwner,
                subject: subject.leadChangeNextOwner,
                body: `${user.name} has assigned you a new lead ${record.lead.name}, from ${previousOwner.response.name}`,
                parameter: [
                  {
                    _id: record.lead._id,
                    module: "Lead",
                  },
                ],
              },
            };
            await sendNotification(payloadNextOwner);

            /** Send notification to previous assignee */
            /** Email notification */
            let dataEmailPreviousOwner = {
              email: previousOwner.response.emailAddress,
              template: template.leadChangePreviousOwner,
              model: {
                assigner_name: user.name,
                next_lead_owner: nextOwner.response.name,
                assignee_name: previousOwner.response.name,
                lead_name: record.lead.name,
                company_name: record.lead.companyName,
                action_url: `${config.arvisAppBaseUrl}app/crm/lead/${record.lead._id}`,
              },
            };
            await sendEmail(dataEmailPreviousOwner);

            /** App notification */
            let payloadPreviousOwner = {
              template: template.leadChangePreviousOwner,
              model: {
                user: record.previousOwner,
                subject: subject.leadChangePreviousOwner,
                body: `${user.name} has changed your lead ${record.lead.name}, to ${nextOwner.response.name}`,
                parameter: [
                  {
                    _id: record.lead._id,
                    module: "Lead",
                  },
                ],
              },
            };
            await sendNotification(payloadPreviousOwner);
          }

          return true;
        } catch (error) {
          return false;
        }
      };

      for (const record of res.sender) {
        await sending(record);
      }

      createResponse(res, 200, { response: res.response });
    } catch (error) {
      createResponse(res, 200, { response: res.response });
    }
  },
  leadConverted: async (req, res) => {
    try {
      const lead = res.sender.lead;
      const user = res.locals.user;

      /** App Notification*/
      let payload = {
        template: template.leadConverted,
        model: {
          user: res.locals.user.manager,
          subject: subject.leadConverted,
          body: `${user.name} has changed the lead status to converted: ${lead.name}`,
          parameter: [],
        },
      };
      await sendNotification(payload);
      createResponse(res, 200, { response: res.response });
    } catch (error) {
      createResponse(res, 200, { response: res.response });
    }
  },
  leadUpdated: async (req, res) => {
    try {
      let owner = await getUserData({
        userId: res.sender.owner,
      });

      const user = res.locals.user;
      const lead = res.sender.lead;
      const leadStatus = res.sender.leadStatus;

      /** Email Notification*/
      let dataEmail = {
        email: owner.response.emailAddress,
        template: template.leadUpdated,
        model: {
          user_name: user.name,
          opportunity_owner: owner.response.name,
          lead_name: lead.name,
          company_name: lead.companyName,
          lead_status: leadStatus.name,
          action_url: `${config.arvisAppBaseUrl}app/crm/lead/${lead._id}`,
        },
      };
      await sendEmail(dataEmail);

      /** App Notification*/
      let payload = {
        template: template.leadUpdated,
        model: {
          user: res.sender.owner,
          subject: subject.leadUpdated,
          body: `${user.name} has changed your Lead Information. Please check the new changes: ${lead.name}`,
          parameter: [
            {
              _id: lead._id,
              module: "Lead",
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

module.exports = leadNotification;
