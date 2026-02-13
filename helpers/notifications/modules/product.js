const { getUserData } = require("../../../helpers/getDataFromMainApp");
const { sendEmail, sendNotification } = require("../notification");
const template = require("../template");
const subject = require("../subject");
const { createResponse } = require("../../httpResponse");
const config = require("../../../config");

const productNotification = {
  stockRemaining: async (req, res) => {
    try {
      const products = res.sender.products;

      /** Email notification */
      const emailNotif = async (product) => {
        let dataEmail = {
          email: product.owner.emailAddress,
          template: template.stockRemaining,
          model: {
            product_name: product.name,
            user_name: product.owner.name,
            product_quantity: product.stock,
            action_url: `${config.arvisAppBaseUrl}app/crm/product-detail/${product._id}`,
          },
        };
        await sendEmail(dataEmail);
      };

      /** App Notification*/
      const appNotif = async (product) => {
        let payload = {
          template: template.stockRemaining,
          model: {
            user: product.owner._id,
            subject: subject.stockRemaining,
            body: `${product.name} is approaching zero, Current quantity: ${product.stock}`,
            parameter: [
              {
                _id: product._id,
                module: "Product",
              },
            ],
          },
        };
        await sendNotification(payload);
      };

      for (const product of products) {
        let owner = await getUserData({
          userId: product.owner,
        });
        product.owner = owner.response;

        await emailNotif(product);
        await appNotif(product);
      }

      createResponse(res, 200, { response: res.response });
    } catch (error) {
      createResponse(res, 200, { response: res.response });
    }
  },
};

module.exports = productNotification;
