class DateTimeFormatter {
  static format(pattern = 'YYYY-MM-DD HH:mm:ss', date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    
    return pattern
      .replace('YYYY', year)
      .replace('MM', month)
      .replace('DD', day)
      .replace('HH', hours)
      .replace('mm', minutes)
      .replace('ss', seconds);
  }
}
function nowDate() {
  return DateTimeFormatter.format()
}
module.exports = {
  nowDate
}
// 使用示例
// console.log(DateTimeFormatter.format()); // 2025-08-28 19:13:48
// console.log(DateTimeFormatter.format('YYYY年MM月DD日')); // 2025年08月28日
// console.log(DateTimeFormatter.format('HH:mm:ss')); // 19:13:48
// console.log(DateTimeFormatter.format('YYYY/MM/DD HH:mm')); // 2025/08/28 19:13