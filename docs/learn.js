// Phần kiến thức. Sơ đồ được tô từ chính bộ máy luận bài.
const dia = (kind, cls) => { const g = E.grid(kind); return `<div class="dia" style="grid-template-columns:repeat(${g.W},1fr)" aria-hidden="true">${g.cells.map(([r, c], i) => `<i class="${cls(g, i)}" style="grid-row:${r + 1};grid-column:${c + 1}"></i>`).join('')}</div>`; };
const row = (n, cls) => `<div class="dia" style="grid-template-columns:repeat(${n},1fr)" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="${cls(i)}"></i>`).join('')}</div>`;
const Q = 18, by = (f, f2) => (g, i) => i === Q ? 'me' : f(g).includes(i) ? 'a' : f2 && f2(g).includes(i) ? 'b' : '';
const LEARN = {
  small: [
    ['3 lá', row(3, i => i === 1 ? 'me' : 'a'), 'Lá giữa là trọng tâm. Đọc cặp 1+2, rồi 2+3, sau cùng nối hai lá ngoài 1+3 như một tấm gương ôm lấy lá giữa.', 'Hợp với câu hỏi ngắn, chuyện trong ngày, câu hỏi có hay không.'],
    ['5 lá', row(5, i => i === 2 ? 'me' : i === 0 || i === 4 ? 'a' : 'b'), 'Đọc lá giữa trước, rồi đọc cả hàng thành một câu. Sau đó phản chiếu: 1+5 là khung của câu chuyện, 2+4 là phần đang diễn ra bên trong.', 'Hai lá trái nghiêng về nguyên do, hai lá phải nghiêng về hướng đi tới.'],
    ['5 lá: chữ thập', `<div class="dia" style="grid-template-columns:repeat(3,1fr)" aria-hidden="true">${[[2, 1, 'b'], [2, 3, 'b'], [1, 2, 'a'], [3, 2, 'a'], [2, 2, 'me']].map(([r, c, k]) => `<i class="${k}" style="grid-row:${r};grid-column:${c}"></i>`).join('')}</div>`, 'Trái: bạn lúc này. Phải: điều giúp và cản. Trên: bước đầu. Dưới: kết quả gần. Giữa: lá quyết định.', 'Hợp nhất với câu hỏi có hay không, vì bài cho biết cả lý do. Lá đại diện được lấy ra khỏi bộ trước khi xáo.'],
    ['Kẹp lá chủ đề', row(5, i => i === 2 ? 'me' : 'a'), 'Chọn trước một lá cho chuyện đang hỏi, ví dụ Fish cho tiền, rồi xem các lá nằm hai bên nó.', 'Trong phần Trải bài, chọn “Đặt sẵn lá chủ đề” ở mục Lá giữa.'],
    ['9 lá: chữ thập và bốn góc', dia('nine', (g, i) => i === 4 ? 'me' : E.N9.cross.includes(i) ? 'a' : 'b'), 'Lá giữa là cốt lõi. Bốn lá chữ thập chạm trực tiếp vào nó. Bốn góc là khung, tức hoàn cảnh bên ngoài.', 'Cột: quá khứ, hiện tại, tương lai. Hàng: điều đang nghĩ, thực tế, nền tảng bên dưới. Có trường phái đọc ngược lại, lấy hàng làm thời gian.'],
    ['9 lá: quân mã', dia('nine', (g, i) => i === 0 ? 'me' : g.knight(0).includes(i) ? 'a' : ''), 'Từ một lá, đi như quân mã trong cờ vua: hai ô thẳng, một ô ngang. Các lá chạm tới cho biết ảnh hưởng ẩn.', 'Lá giữa ô 3×3 không có nước mã nào. Trải 3 và 5 lá cũng không dùng được kỹ thuật này.']],
  gt: [
    ['Quanh bạn', dia('gt8', by(g => g.box(Q))), 'Tám lá sát lá đại diện nói về chuyện đang chạm tới bạn lúc này. Càng gần càng mạnh.'],
    ['Quá khứ và tương lai', dia('gt8', by(g => g.ray(Q, 0, -1), g => g.ray(Q, 0, 1))), 'Hàng ngang của lá đại diện: bên trái đã qua, bên phải sắp tới. Bạn đứng càng sát mép trái, phần tương lai càng dài.'],
    ['Trên và dưới', dia('gt8', by(g => g.ray(Q, -1, 0), g => g.ray(Q, 1, 0))), 'Lá ở trên là điều đang choán tâm trí. Lá ở dưới là nền tảng và phần ít để ý.'],
    ['Đường chéo', dia('gt8', by(g => [...g.ray(Q, -1, -1), ...g.ray(Q, 1, -1)], g => [...g.ray(Q, -1, 1), ...g.ray(Q, 1, 1)])), 'Hai nhánh trái cho biết ảnh hưởng cũ, hai nhánh phải là khả năng đang mở.'],
    ['Quân mã', dia('gt8', by(g => g.knight(Q))), 'Những lá không đứng cạnh nhưng vẫn tác động ngầm. Dùng được cho mọi lá: Heart cho tình cảm, Fish cho tiền.'],
    ['Phản chiếu', dia('gt8', by(g => Object.values(g.mirror(Q)))), 'Gập đôi bàn bài theo chiều ngang, dọc và cả hai. Lá trùng chỗ là tấm gương của nhau: mặt còn lại của cùng một chuyện.'],
    ['Điểm gặp mặt', dia('gt8', (g, i) => i === Q || i === 6 ? 'me' : g.meet(Q, 6).includes(i) ? 'a' : ''), 'Lấy hàng của lá này cắt cột của lá kia. Hai ô giao nhau cho biết điều nằm giữa hai lá, ví dụ giữa Man và Woman, hoặc giữa bạn và công việc.'],
    ['Nhà', dia('gt8', (g, i) => i === Q ? 'me' : ''), 'Ô thứ 1 là nhà Rider, ô thứ 2 là nhà Clover, cứ thế tới 36. Lá nằm trong nhà nào thì chuyện của nó diễn ra ở lĩnh vực ấy. Lá về đúng nhà mình thì nghĩa mạnh gấp đôi.', 'Chuỗi nhà: từ lá A xem A ở nhà nào, tìm lá mang tên nhà đó, xem nó ở nhà nào, và đi tiếp tới khi quay về A.'],
    ['Bốn góc và trung tâm', dia('gt8', (g, i) => g.corners.includes(i) ? 'a' : g.center.includes(i) ? 'b' : ''), 'Bốn góc là khung của cả bức tranh, bốn lá giữa là điều nằm trong tim câu chuyện. Đọc hai lớp này trước để nắm chủ đề.'],
    ['Ba lá đầu và dòng số mệnh', dia('gt8', (g, i) => i < 3 ? 'a' : i > 31 ? 'b' : ''), 'Ba lá đầu cho biết chủ đề mở ra. Trong cách trải 8×4+4, bốn lá cuối là lời kết, thường đọc cho vài tuần tới vài tháng.'],
    ['Gần và xa', dia('gt8', (g, i) => i === Q ? 'me' : g.dist(Q, i) <= 2 ? 'a' : g.dist(Q, i) >= 5 ? 'b' : ''), 'Lối đọc cổ nhất, theo tờ hướng dẫn mang tên Philippe Lenormand. Ví dụ Tree ở xa là khỏe, Key ở xa là kế hoạch dễ trượt, Fish ở xa là đầu cơ thất bại.', 'Hướng và lá kề bên cũng tính: Ring bên phải bạn là liên kết tốt, bên trái và xa là dễ đứt. Lily trên bạn là được nể, dưới bạn là bị thử. Letter không kề Clouds là tin vui, kề Clouds là tin buồn.']],
  src: [
    ['Tự học Lenormand', 'https://tuhoclenormand.wordpress.com/', 'Blog tiếng Việt của AoiRey: ghép cặp, câu hỏi có hay không, thời gian, các bước đọc Grand Tableau theo Rana George và Andy Boroveshengra, có bài mẫu kèm phản hồi thật.'],
    ['Tờ hướng dẫn "Philippe Lenormand", bản tiếng Anh', 'https://lozzyslenormand.com/wp-content/uploads/2020/09/LeNormand-English-LWB.pdf', 'Tài liệu in kèm bộ bài từ thế kỷ 19, có đủ 36 lá theo gần xa và một bàn bài mẫu.'],
    ['The Game of Hope, bản dịch tiếng Anh', 'https://www.divinemuses.net/divinemusings/the-game-of-hope', 'Luật trò chơi gốc của J. K. Hechtel, tổ tiên của bộ bài.'],
    ["Lozzy's Lenormand: nghĩa gần xa", 'https://lozzyslenormand.com/grand-tableau-traditional-method-i-near-far-meanings/', 'So nghĩa cổ với nghĩa hiện đại từng lá, có bài luận mẫu.'],
    ["Lozzy's Lenormand: các bước đọc Grand Tableau", 'https://lozzyslenormand.com/how-to-read-the-grand-tableau-part-i/', 'Chín bước đọc bàn 9 × 4.'],
    ["Lozzy's Lenormand: quân mã và phản chiếu", 'https://lozzyslenormand.com/knighting-mirroring-reflection-techniques-in-the-grand-tableau/', 'Ví dụ đầy đủ trên lá Woman.'],
    ['Labyrinthos: Grand Tableau', 'https://labyrinthos.co/blogs/learn-tarot-with-labyrinthos-academy/how-to-read-the-grand-tableau-a-36-card-lenormand-spread', 'Đường chéo, trung tâm, bốn lá số mệnh.'],
    ['Labyrinthos: nhà', 'https://labyrinthos.co/blogs/learn-tarot-with-labyrinthos-academy/lenormand-houses-how-to-read-the-grand-tableau-an-alternate-or-additional-method', 'Câu hỏi mà mỗi nhà trả lời.'],
    ['Labyrinthos: trải 5 lá', 'https://labyrinthos.co/blogs/learn-tarot-with-labyrinthos-academy/how-to-read-five-card-and-seven-card-lenormand-spreads', 'Đọc thành câu, đọc cặp, phản chiếu.'],
    ['Labyrinthos: trải 9 lá', 'https://labyrinthos.co/blogs/learn-tarot-with-labyrinthos-academy/how-to-read-nine-card-portrait-box-or-3x3-lenormand-spreads', 'Hàng, cột, chéo, góc.'],
    ['lenormand.io', 'https://lenormand.io/guides/how-to-read-card-combinations/', 'Các kiểu ghép lá, có trang riêng cho từng lá. Tiếng Anh.'],
    ['Soultarot', 'https://www.soultarot.de/lenormand/deutung-der-karten/', 'Bảng nghĩa, thời gian, có hay không cho 36 lá. Tiếng Đức, có PDF miễn phí.'],
    ['Lenormandia', 'https://www.lenormandia.net/lenormand-downloads/', 'Mẫu Grand Tableau và bảng nhà để in. Tiếng Đức.'],
    ['Mèo Béo: ý nghĩa 36 lá', 'https://meobeostudio.com/lenormand/y-nghia', 'Tra cứu miễn phí bằng tiếng Việt.']]
};
