module.exports = (product = {}) => {
  const price = product.salesPrice || product.listPrice
  const discount = product.discount || 0
  const discounted = (100 - discount)/100
  const totalPrice = price * discounted * product.qty

  return Math.round(totalPrice)
}