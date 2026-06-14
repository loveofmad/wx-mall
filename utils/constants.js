// 订单状态
const ORDER_STATUS = {
  ALL: { label: '全部', value: '' },
  PENDING_PAY: { label: '待付款', value: 'pending_pay' },
  PENDING_SHIP: { label: '待发货', value: 'pending_ship' },
  SHIPPED: { label: '待收货', value: 'shipped' },
  COMPLETED: { label: '待评价', value: 'completed' },
  REFUNDING: { label: '退款中', value: 'refunding' }
}

// 模拟城市数据（简化版）
const CITIES = {
  '北京市': ['东城区','西城区','朝阳区','海淀区','丰台区','石景山区'],
  '上海市': ['黄浦区','徐汇区','长宁区','静安区','普陀区','虹口区','浦东新区'],
  '广东省': ['广州市','深圳市','珠海市','汕头市','佛山市','东莞市'],
  '浙江省': ['杭州市','宁波市','温州市','嘉兴市','湖州市','绍兴市'],
  '江苏省': ['南京市','无锡市','徐州市','常州市','苏州市','南通市']
}

module.exports = { ORDER_STATUS, CITIES }