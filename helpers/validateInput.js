
const validatePhoneNumber = (phoneNumber) => {
  const regex = new RegExp('^[0-9]*$','gm')
  return regex.test(phoneNumber)
}

const validatePositiveNumber = (positiveNumber) => {
  return positiveNumber > 0
}

module.exports = {
  validatePhoneNumber,
  validatePositiveNumber
}