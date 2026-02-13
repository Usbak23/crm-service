const { getUserData } = require("../../../helpers/getDataFromMainApp");
const { sendEmail, sendNotification } = require("../notification");
const template = require("../template");
const subject = require("../subject");
const { createResponse } = require("../../httpResponse");
const config = require("../../../config");

const commentNotification = {
  taskCommentCreated: async (req, res) => {
    try {
      const { module, users, type } = res.notif;

      /** App notification */
      const appNotif = async (module, user, type, notif) => {
        const bodies = {
          comment: `${res.locals.user.name} commented on ${type} module related to ${type === 'Task' ? module.subject : module.name}`,
          mentions: `${res.locals.user.name} mentioned you on ${type} module related to ${type === 'Task' ? module.subject : module.name}`,
          reply: `${res.locals.user.name} replied on ${type} module related to ${type === 'Task' ? module.subject : module.name}`
        }

        let payload = {
          template: template.comment,
          model: {
            user: user._id,
            subject: subject.comment,
            body: bodies[notif],
            parameter: [
              {
                _id: module._id,
                module: type,
              },
            ],
          },
        };
        await sendNotification(payload);
      }

      for (const index in users) {
        for (const user of users[index]) {
          await appNotif(module, user, type, index); 
        }
      }

      return createResponse(res, 200, {response: res.response});

    } catch (error) {
      createResponse(res, 200, { response: res.response });
    }
  }
}

module.exports = commentNotification;