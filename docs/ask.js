// Hiểu câu hỏi: lĩnh vực và kiểu hỏi. Có dấu thì so có dấu, gõ không dấu thì so không dấu.
const ASK = (() => {
  const bare = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const TOPIC = {
    love: 'yêu|tình yêu|tình cảm|người yêu|người ấy|người cũ|crush|ny|nyc|chồng|vợ|kết hôn|hôn nhân|đám cưới|cưới|hẹn hò|chia tay|ly hôn|quay lại|độc thân|thích mình|thích em|thích anh|nhớ mình|mối quan hệ|ngoại tình|duyên',
    work: 'công việc|việc làm|việc mới|tìm việc|có việc|đi làm|nhận việc|nghỉ việc|nhảy việc|đổi việc|chuyển việc|xin việc|sếp|đồng nghiệp|phỏng vấn|thăng chức|sự nghiệp|dự án|công ty|sa thải|thi|thi đỗ|kỳ thi|học|du học|khách hàng|hợp đồng|deadline',
    money: 'tiền|tiền bạc|lương|nợ|tài chính|đầu tư|kinh doanh|buôn bán|lợi nhuận|thu nhập|mua nhà|bán nhà|mua xe|vay|vốn|chứng khoán|cổ phiếu',
    self: 'bản thân|nội tâm|chữa lành|tâm trạng|cảm xúc|phát triển|mình là ai|bài học|lo âu|mệt mỏi'
  };
  const BAD = 'chia tay|ly hôn|mất|thất bại|lừa|bị lừa|phản bội|ngoại tình|sa thải|bị đuổi|đuổi việc|trễ|rớt|trượt|thua|lỗ|xấu|cãi nhau|ghét|nói dối|giấu|người thứ ba|gặp khó|rủi ro';
  const NAMES = { yes: 'có hay không', should: 'có nên hay không', when: 'khi nào', who: 'ai', why: 'vì sao', how: 'làm thế nào', choice: 'chọn giữa hai hướng', open: 'chiều hướng chung' };
  return raw => {
    const s = String(raw || '').normalize('NFC').toLowerCase().trim(); if (!s) return null;
    const ascii = !/[^\x00-\x7f]/.test(s), q = ' ' + s.replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ';
    const has = p => new RegExp(' (?:' + (ascii ? bare(p) : p) + ') ').test(q), rx = p => new RegExp(ascii ? bare(p) : p).test(q);
    const n = p => p.split('|').filter(has).length;
    const best = Object.keys(TOPIC).map(k => [k, n(TOPIC[k])]).sort((a, b) => b[1] - a[1])[0];
    const type = has('khi nào|bao giờ|bao lâu|lúc nào|mấy tháng|tháng mấy|ngày nào') ? 'when'
      : !rx(' hay (là )?(không|chưa) ') && (has('hay là') || rx(' (nên|chọn) .+ hay .+')) ? 'choice'
      : rx(' nên .*(không|chưa) $') ? 'should'
      : has('vì sao|tại sao|sao lại|nguyên nhân|lý do') ? 'why'
      : has('làm sao|làm thế nào|làm gì|cách nào|bằng cách nào|nên làm') ? 'how'
      : rx(' (không|chưa) $') || has('liệu') ? 'yes'
      : has('ai|người nào|người như thế nào') ? 'who' : 'open';
    return { topic: best[1] ? best[0] : null, type, name: NAMES[type], bad: n(BAD) > 0,
      health: has('bệnh|sức khỏe|ung thư|mang thai|có thai|có bầu|phẫu thuật|khám|thuốc|kiện|tòa án'),
      crisis: has('tự tử|tự sát|muốn chết|không muốn sống|kết thúc cuộc đời|tự làm đau') };
  };
})();
if (typeof module !== 'undefined') module.exports = ASK;
