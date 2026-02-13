const { getUserData } = require("../../../helpers/getDataFromMainApp");
const { sendEmail, sendNotification } = require("../notification");
const template = require("../template");
const subject = require("../subject");
const { createResponse } = require("../../httpResponse");
const config = require("../../../config");

const caseNotification = {
  caseCreated: async (req, res) => {
    try {
      const _case = res.sender.case;
      const user = res.locals.user;

      /** App Notification*/
      if (res.locals.user.manager) {
        let payload = {
          template: template.caseCreated,
          model: {
            user: res.locals.user.manager,
            subject: subject.caseCreated,
            body: `${user.name} has created a new case from Account ${_case.account.name}. with the priority is : ${_case.priority.name}, ${_case.subject}.`,
            parameter: [
              {
                _id: _case._id,
                module: "Case",
              },
            ],
          },
        };
        await sendNotification(payload);
      }

      createResponse(res, 200, { response: res.response });
    } catch (error) {
      createResponse(res, 200, { response: res.response });
    }
  },

  ownerChanged: async (req, res) => {
    try {
      const user = res.locals.user;

      /** App Notification*/
      const sending = async (_case) => {
        let payload = {
          template: template.caseOwnerChanged,
          model: {
            user: _case.owner,
            subject: subject.caseOwnerChanged,
            body: `${user.name} has assigned you a new case ${_case.number} from Account ${_case.account.name} with the priority is : ${_case.priority.name}, ${_case.subject}`,
            parameter: [
              {
                _id: _case._id,
                module: "Case",
              },
            ],
          },
        };
        await sendNotification(payload);
      };

      for (const _case of res.sender.cases) {
        await sending(_case);
      }

      createResponse(res, 200, { response: res.response });
    } catch (error) {
      createResponse(res, 200, { response: res.response });
    }
  },
};

module.exports = caseNotification;
