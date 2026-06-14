const formatTime = date => {
  const y = date.getFullYear()
  const m = pad(date.getMonth() + 1)
  const d = pad(date.getDate())
  const h = pad(date.getHours())
  const min = pad(date.getMinutes())
  return y + '-' + m + '-' + d + ' ' + h + ':' + min
}

const pad = n => n < 10 ? '0' + n : n

const formatPrice = price => '¥' + parseFloat(price).toFixed(2)

const toast = (title, icon = 'none') => {
  wx.showToast({ title, icon, duration: 1500 })
}

module.exports = { formatTime, formatPrice, toast }