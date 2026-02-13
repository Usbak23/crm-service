const User = require("../models/user");
const Role = require("../models/role");
const AccessMenu = require("../models/accessMenu");
const Area = require("../models/area");
const Sector = require("../models/sector");
const Group = require("../models/group");
const template = require("../helpers/notifications/template");
const { sendEmail } = require("../helpers/notifications/notification");
const config = require("../config");

const { createResponse } = require("../helpers/httpResponse");
const {
  freeTrialRegistration,
  addOrganizationMember,
} = require("../helpers/getDataFromMainApp");

const errorMessage = require("../errorMessage");

const registrationCrmController = {
  onboarding: async (req, res) => {
    try {
      let user = await User.findOne({
        user: res.locals.user._id,
        organization: res.locals.user.organization,
      });

      if (!user) {
        createResponse(res, 404, { message: errorMessage.userNotFound });
        return;
      }

      if (user.hadOnBoarding) {
        createResponse(res, 403, {
          message: errorMessage.userAlreadyOnboarding,
        });
        return;
      }

      await User.update(user._id, {
        hadOnBoarding: true,
        onBoardingDate: new Date(),
      });

      createResponse(res, 200);
    } catch (error) {
      createResponse(res, 500, { error: error });
    }
  },

  confirm: async (req, res) => {
    try {
      const user = await User.findOne({
        email: res.locals.user.emailAddress,
        organization: req.body.organizationId,
      });

      if (!user) {
        createResponse(res, 404, {
          message: errorMessage.userNotFound,
        });
        return;
      }

      if (user.confirmationStatus === "Completed") {
        return createResponse(res, 403, {
          message: errorMessage.userAlreadyConfirm,
        });
      }
      //update organization member to arvisDB
      await addOrganizationMember({
        organizationId: user.organization,
        userId: res.locals.user._id,
      });

      const toUpdate = {
        user: res.locals.user._id,
        confirmationStatus: "Completed",
      };

      await User.update(user._id, toUpdate);

      createResponse(res, 200);
    } catch (error) {
      if (error.response.status == 404) {
        createResponse(res, 404, {
          message: { [res.locals.language]: error.response.data.message },
        });
        return;
      }
      createResponse(res, 500, { error: error });
    }
  },

  freeTrial: async (req, res) => {
    try {
      let checkUser = await User.findOne({
        user: res.locals.user._id,
      });
      if (checkUser) {
        createResponse(res, 404, { message: errorMessage.userAlreadyRegister });
        return;
      }
      let userId = res.locals.user._id;
      let updateData = await freeTrialRegistration({
        companyName: req.body.companyName,
        totalEmployee: req.body.totalEmployee,
        phoneNumber: req.body.phoneNumber,
        jobTitle: req.body.jobTitle,
        userId: userId,
      });
      let organizationId = updateData.response._id;

      // CREATE ROLE
      const accessMenus = await AccessMenu.generateAll();
      const access = {
        name: "Super Admin",
        accessMenus: {
          CRM: accessMenus,
        },
      };
      let dataToCreate = {
        createdBy: res.locals.user._id,
        updatedBy: res.locals.user._id,
        organization: organizationId,
      };
      Object.keys(access).forEach((x) => {
        dataToCreate[x] = access[x];
      });
      let role = await Role.create(dataToCreate);

      //generate general data area, sector, group
      let generateArea = {
        createdBy: res.locals.user._id,
        updatedBy: res.locals.user._id,
        organization: organizationId,
        name: "General Area",
      };
      let area = await Area.create(generateArea);

      let generateSector = {
        createdBy: res.locals.user._id,
        updatedBy: res.locals.user._id,
        organization: organizationId,
        name: "General Sector",
        area: area._id,
      };
      let sector = await Sector.create(generateSector);

      let generateGroup = {
        createdBy: res.locals.user._id,
        updatedBy: res.locals.user._id,
        organization: organizationId,
        name: "General Group",
        area: { areas: area._id },
        sector: {
          allSector: [
            {
              area: area._id,
            },
          ],
          sectors: sector._id,
        },
      };
      let group = await Group.create(generateGroup);

      //create user in crm
      let dataUser = {
        user: res.locals.user._id,
        name: res.locals.user.name,
        email: res.locals.user.emailAddress,
        role: role._id,
        groups: group._id,
        organization: organizationId,
      };
      await User.create(dataUser);

      /** Email notification */
      let emailPayload = {
        email: res.locals.user.emailAddress,
        template: template.freeTrialRequest,
        model: {
          product_name: "CRM",
          name: res.locals.user.name,
          full_name: res.locals.user.name,
          user_phone_number: res.locals.user.phoneNumber,
          user_email_address: res.locals.user.emailAddress,
          support_email: config.supportEmail,
        },
      };
      // await sendEmail(emailPayload);

      createResponse(res, 200);
    } catch (error) {
      if (error.response) {
        if (error.response.status == 400) {
          createResponse(res, 400, {
            message: { [res.locals.language]: error.response.data.message },
          });
          return;
        }
      }
      createResponse(res, 500, { error: error });
    }
  },
};

module.exports = registrationCrmController;
