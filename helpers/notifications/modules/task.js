const { getUserData } = require("../../../helpers/getDataFromMainApp");
const { sendEmail, sendNotification } = require("../notification");
const template = require("../template");
const subject = require("../subject");
const { createResponse } = require("../../httpResponse");
const config = require("../../../config");

const formatNotificationDate = (date) => {
  if (!date) {
    return "-";
  }
  return date.toLocaleString("en", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
};

const taskNotification = {
  taskCreated: async (req, res) => {
    try {
      const tasks = res.sender.task;
      const user = res.locals.user;

      /** Email notification */
      const emailNotif = async (task) => {
        let dataEmail = {
          email: task.asignee.emailAddress,
          template: template.taskCreated,
          model: {
            assignee_name: task.asignee.name,
            assigner_name: user.name,
            module_name: task.type,
            task_name: task.subject,
            task_due_date: formatNotificationDate(task.dueDate),
            action_url: `${config.arvisAppBaseUrl}app/crm/task/${task._id}`,
          },
        };
        await sendEmail(dataEmail);
      };

      /** App Notification*/
      const appNotif = async (task) => {
        let payload = {
          template: template.taskCreated,
          model: {
            user: task.asignee._id,
            subject: subject.taskCreated,
            body: `${user.name} has assigned you a new task related to ${
              task.type
            }: ${task.subject} and ${formatNotificationDate(
              task.dueDate
            )} is the due date for the task`,
            parameter: [
              {
                _id: task._id,
                module: "Task",
              },
            ],
          },
        };
        await sendNotification(payload);
      };

      for (const task of tasks) {
        let asignee = await getUserData({
          userId: task.assignedTo,
        });
        task.asignee = asignee.response;

        await emailNotif(task);
        await appNotif(task);
      }

      createResponse(res, 200, { response: res.response });
    } catch (error) {
      createResponse(res, 200, { response: res.response });
    }
  },
  taskCompleted: async (req, res) => {
    try {
      const task = res.sender.task;
      const user = res.locals.user;

      let assigner = await getUserData({
        userId: task.createdBy,
      });

      if (task.status == "complete") {
        /** Email Notification*/
        let dataEmail = {
          email: assigner.response.emailAddress,
          template: template.taskCompleted,
          model: {
            assignee_name: user.name,
            assigner_name: assigner.response.name,
            module_name: task.type,
            task_name: task.subject,
            task_due_date: formatNotificationDate(task.dueDate),
            action_url: `${config.arvisAppBaseUrl}app/crm/task/${task._id}`,
          },
        };
        await sendEmail(dataEmail);

        /** App Notification*/
        let payload = {
          template: template.taskCompleted,
          model: {
            user: task.createdBy,
            subject: subject.taskCompleted,
            body: `${user.name} has completed the task ${
              task.subject
            } with the due date for task is ${formatNotificationDate(
              task.dueDate
            )}`,
            parameter: [
              {
                _id: task._id,
                module: "Task",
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
};

module.exports = taskNotification;
