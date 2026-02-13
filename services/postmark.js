const postmark = require("postmark");
const config = require('../config');

const templates = {
  dev: {
    'userInvitation': '24395555'
  },
  remotedev: {
    'userInvitation': '24395555'
  },
  stg: {
    'userInvitation': '24429582'
  },
  prod: {
    'userInvitation': '24431318'
  }
}

const templateCode = templates[config.env]

const senderEmail = {
  'userInvitation': config.postmarkDefaultSenderEmail
}

const client = new postmark.Client(config.postmarkApiToken)

const sendEmail = (params = {}) => {
  return new Promise(async (resolve, reject) => {
    try {
      let postmarkResponse = await client.sendEmailWithTemplate({
        TemplateId: templateCode[params.template],
        From: senderEmail[params.template],
        To: params.email,
        TemplateModel: params.model
      })
      resolve(postmarkResponse)
    } catch (error) {
      reject(error)
    }
  })
}

module.exports = {
  sendEmail,
}
