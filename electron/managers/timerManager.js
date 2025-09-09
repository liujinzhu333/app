// 定时器管理
const { nowDate } = require('../utils/dateTime')
class TimerManager {
  constructor(){
    this.timers = {}
  }
  setTimer(id, minutes, callback) {
    // 清除已存在的同名定时器，防止重复设置
    if (this.timers[id]) {
      clearTimeout(this.timers[id]);
    }
    // 将分钟转换为毫秒
    const milliseconds = minutes * 60 * 1000;
    const timer = setTimeout(() => {
      callback()
    }, milliseconds)
    this.timers[id] = {
      id,
      minutes: minutes,
      time: nowDate(),
      timer,
    }
  }
}

module.exports = TimerManager