// Thứ tự và ngữ cảnh. DIR: cặp đổi nghĩa khi đổi thứ tự. BYTOPIC: cặp đổi nghĩa theo lĩnh vực đang hỏi.
const DIR_TEXT = `
8|2 Khép lại rồi gặp may;9 Buồn qua đi, niềm vui trở lại;16 Hy vọng mới sau một kết thúc;17 Kết thúc mở ra thay đổi;18 Chuyện cũ khép lại, còn bạn ở bên;24 Lòng mở lại sau một lần tan vỡ;25 Hết giai đoạn cũ, bước vào cam kết mới;30 Kết thúc trong bình yên;31 Qua giai đoạn tối, trời sáng trở lại;33 Kết thúc chính là lời giải;34 Cắt chỗ thua lỗ, tiền chảy lại;35 Sau kết thúc là chỗ đứng vững
2|8 Vận may tạm hết;
9|8 Niềm vui tàn, lời chào tạm biệt;
16|8 Hy vọng tắt, ước mơ phải gác lại;
17|8 Thay đổi dẫn tới một kết thúc;
18|8 Tình bạn khép lại;
24|8 Tình cảm khép lại;
25|8 Cam kết chấm dứt;
30|8 Sự yên ổn không còn;
31|8 Ánh sáng tắt dần, thành công đi tới hồi kết;
33|8 Cánh cửa đóng lại, lời giải không dùng được nữa;
34|8 Nguồn tiền dừng;
35|8 Nền tảng cũ chấm dứt, công việc kết thúc
6|2 Mây tan, cơ may ló ra;9 Hết lo thì có tin vui;16 Mù mờ rồi thấy hướng;17 Rối rắm buộc phải đổi khác;18 Lúc rối có bạn giúp;24 Rối lòng rồi nhận ra mình thương ai;25 Hiểu lầm xong thì đi tới thỏa thuận;30 Sóng gió lắng xuống;31 Mây tan, trời lại sáng;33 Mơ hồ rồi sẽ rõ;34 Tiền bạc rối rồi gỡ được;35 Bấp bênh rồi vững lại;8 Sự mù mờ chấm dứt;10 Mơ hồ bị cắt đứt, mọi thứ rõ ra
2|6 Cơ hội bị che khuất;
9|6 Niềm vui kèm nỗi lo;
16|6 Hy vọng bị che mờ một thời gian;
17|6 Thay đổi mà chưa biết sẽ ra sao;
18|6 Bạn bè khó hiểu, dễ hiểu lầm;
24|6 Tình cảm chưa rõ, lòng rối bời;
25|6 Cam kết chưa chắc chắn;
30|6 Bình yên bị khuấy động;
31|6 Thành công chưa trọn, còn điều nghi ngại;
33|6 Lời giải chưa rõ, đừng vội chốt;
34|6 Tiền bạc mập mờ, sổ sách rối;
35|6 Nền tảng lung lay
23|2 Hao hụt dừng lại nhờ gặp may;9 Hết phiền thì tới niềm vui;16 Lo lắng nhường chỗ cho hy vọng;17 Mệt mỏi nên quyết đổi khác;18 Lúc lo có bạn đỡ đần;24 Tình cảm được vun lại sau khi sứt mẻ;25 Vá lại một cam kết đang rạn;30 Lo lắng lắng xuống;31 Lo lắng tan dưới ánh sáng;33 Tìm được cách chặn mất mát;34 Thứ hao hụt là tiền;35 Hao mòn ngay ở nền tảng;8 Sự mất mát dừng hẳn;10 Chặn đứng sự hao hụt
2|23 Cơ hội vụt mất;
9|23 Niềm vui vơi dần;
16|23 Hy vọng mòn dần;
17|23 Thay đổi gây lo;
18|23 Lòng tin giữa bạn bè hao mòn;
24|23 Tình cảm phai dần;
25|23 Cam kết rạn dần;
30|23 Sự yên ổn bị gặm nhấm;
31|23 Niềm vui bị bớt đi;
33|23 Lời giải để tuột mất;
34|23 Tiền vơi dần;
35|23 Mất dần sự ổn định
10|2 Quyết nhanh mà gặp may;9 Bất ngờ dễ chịu;16 Quyết xong thì thấy hướng;17 Dứt khoát để đổi mới;18 Dứt khoát, có bạn đứng về phía mình;24 Chọn dứt khoát theo trái tim;25 Quyết định nhanh để gắn kết;30 Dứt khoát để được yên;31 Quyết nhanh mà thành công;33 Nhát cắt là lời giải;34 Gặt hái, tiền về nhanh;35 Quyết xong mới vững
2|10 Vận may bị cắt ngang;
9|10 Niềm vui bị cắt ngang;
16|10 Hy vọng bị cắt ngang;
17|10 Thay đổi đột ngột, dễ sốc;
18|10 Rạn nứt bất ngờ với bạn;
24|10 Tan vỡ bất ngờ;
25|10 Cam kết bị cắt đứt;
30|10 Bình yên bị phá vỡ;
31|10 Thành công bị cắt ngang;
33|10 Lời giải nằm ở việc cắt bỏ;
34|10 Khoản chi bất ngờ, phải cắt lỗ;
35|10 Mất chỗ đứng đột ngột
36|2 Qua vất vả rồi gặp may;9 Gánh nặng được đền đáp;16 Giữ niềm tin qua thử thách;17 Vất vả buộc phải đổi khác;18 Có người cùng gánh;24 Yêu bằng sự hy sinh;25 Cam kết vì trách nhiệm;30 Nhẫn nại rồi bình yên;31 Qua thử thách tới ánh sáng;33 Bài học là lời giải;34 Gánh nặng nằm ở tiền bạc;35 Trách nhiệm lâu dài;8 Gánh nặng chấm dứt;10 Gánh nặng được cắt bỏ
2|36 May mắn đi kèm trách nhiệm;
9|36 Niềm vui có cái giá của nó;
16|36 Ước mơ đòi hỏi hy sinh;
17|36 Thay đổi kéo theo gánh nặng;
18|36 Bạn bè thành gánh nặng, hoặc bạn đang khổ;
24|36 Yêu mà nặng lòng;
25|36 Cam kết nặng nề;
30|36 Nỗi buồn của người lớn tuổi, sự yên ổn phải trả giá;
31|36 Thành công kèm áp lực;
33|36 Điều quan trọng cũng là điều nặng nhất;
34|36 Nợ nần, áp lực tiền bạc;
35|36 Kẹt trong trách nhiệm
21|2 Trở ngại nới ra nhờ gặp may;9 Vượt khó rồi được đền đáp;16 Qua núi thì thấy hướng;17 Hết kẹt, bắt đầu chuyển động;18 Vượt khó nhờ có bạn;24 Khoảng cách dần được xóa;25 Vượt trở ngại để tới cam kết;30 Kiên nhẫn chờ rồi yên;31 Vượt trở ngại tới thành công;33 Trở ngại có lời giải;34 Dòng tiền khơi thông lại;35 Khó khăn đứng yên một chỗ;8 Chướng ngại chấm dứt;10 Phá vỡ bế tắc
2|21 May mắn đến chậm;
9|21 Niềm vui bị hoãn;
16|21 Ước mơ bị trì hoãn;
17|21 Thay đổi bị chặn;
18|21 Bạn bè xa cách;
24|21 Lạnh nhạt, tình cảm bị chặn;
25|21 Cam kết bị trì hoãn;
30|21 Yên ổn nhưng đóng kín;
31|21 Thành công bị chặn, phải chờ;
33|21 Có chìa khóa mà cửa chưa mở;
34|21 Dòng tiền bị nghẽn;
35|21 Bế tắc lâu trong công việc
13|4 Nhà có thêm thành viên, chuyện nhỏ trong nhà;
17|7 Thay đổi gặp khó, có người gây rối;
7|17 Rắc rối nảy ra từ thay đổi;
23|7 Mất mát do bị lừa;
7|23 Rắc rối nhỏ dần
`;
const TOPIC_TEXT = { love: `
34-23 Cảm xúc phai nhạt dần;34-24 Cảm xúc dồi dào, yêu mà không giữ chặt;34-25 Tình cảm phóng khoáng đi vào ràng buộc;34-6 Cảm xúc chảy lung tung, chưa rõ yêu hay thích;34-8 Cảm xúc cạn;34-10 Tình cảm bị cắt ngang;34-21 Cảm xúc bị dồn nén;34-35 Cảm xúc tìm được bến đỗ;34-22 Lòng còn nhiều hướng;34-18 Vừa là bạn vừa là người thương;34-7 Cảm xúc dễ lạc sang người khác;34-31 Tình cảm rộn ràng;34-16 Cảm xúc bay bổng, nhiều kỳ vọng;34-36 Yêu tự do nhưng nặng lòng;34-33 Hiểu được cảm xúc thật;34-28 Người nam thích tự do trong tình cảm;34-29 Người nữ thích tự do trong tình cảm
14-24 Tình cảm có toan tính;14-25 Cam kết vì lợi ích;14-23 Sự dối gạt bào mòn tình cảm;14-28 Người nam chưa thành thật;14-29 Người nữ chưa thành thật;14-35 Ở lại vì tính toán nhiều hơn vì yêu;14-34 Yêu vì lợi, hoặc tiền xen vào tình cảm;14-18 Người tỏ ra chung thủy mà chưa thật lòng
35-24 Tình yêu bền vững;35-25 Gắn bó chắc chắn, đôi khi gò bó;35-23 Sự bền chặt đang lỏng ra;35-8 Mối quan hệ dài lâu đi tới kết thúc;35-10 Chỗ dựa tình cảm mất đột ngột;35-28 Người nam muốn gắn bó lâu dài;35-29 Người nữ muốn gắn bó lâu dài;35-21 Quan hệ giậm chân tại chỗ;35-17 Mối quan hệ ổn định chuyển sang bước mới;35-31 Hạnh phúc bền lâu;35-27 Lời hứa lâu dài
15-24 Yêu bằng sự che chở, có khi quá mức;15-25 Gắn bó với người mạnh mẽ;15-34 Người ấy rộng rãi mà thích nắm quyền
19-24 Trái tim khép kín;19-25 Quan hệ chính thức, có giấy tờ;19-28 Người nam giữ khoảng cách;19-29 Người nữ giữ khoảng cách
20-24 Đang tìm hiểu, chưa hứa hẹn;20-25 Từ quen biết tới công khai gắn bó;27-34 Nhắn tin qua lại nhiều, tình cảm còn thoải mái;27-35 Lời hứa có trọng lượng;12-34 Trò chuyện nhiều, tán tỉnh;1-34 Người mới đem theo nhiều cảm xúc;1-35 Người tới và muốn ở lại;13-35 Tình mới mà nghiêm túc;33-34 Hiểu lòng nhau;16-34 Tình cảm nhiều mơ mộng;22-35 Phân vân nên ở lại hay đi`, work: `
24-23 Đam mê với nghề đang cạn;24-35 Yêu nghề, muốn gắn bó lâu;24-8 Hết hứng với công việc;24-25 Ký với nơi mình thật sự thích;24-14 Yêu nghề nhưng môi trường nhiều toan tính;24-28 Đồng nghiệp nam có thiện cảm;24-29 Đồng nghiệp nữ có thiện cảm;25-24 Hợp tác dựa trên thiện cảm;25-8 Hợp đồng chấm dứt;25-10 Hợp đồng bị cắt đột ngột;25-23 Thỏa thuận mất dần giá trị;10-24 Rời một công việc mình từng thích;10-25 Hợp đồng bị cắt;18-24 Đồng nghiệp thân thiết;22-24 Chọn giữa đam mê và ổn định;7-24 Dễ vướng chuyện tình cảm nơi làm việc;7-25 Hợp đồng có điều khoản rắc rối;11-24 Nhiệt huyết mà hay va chạm;1-24 Lời mời đúng việc mình thích;9-25 Lời mời ký kết tốt;13-24 Bắt đầu một việc mình yêu thích;17-24 Chuyển sang việc hợp lòng hơn;36-24 Tận tụy tới kiệt sức;6-24 Chưa chắc mình có thích việc này;21-24 Thiếu hứng thú, công việc trì trệ`, money: `
24-34 Chi tiền cho người mình thương;24-23 Chi theo cảm xúc nên hao;25-8 Khoản cam kết tài chính chấm dứt;25-24 Góp vốn dựa trên tình cảm;25-23 Khoản trả đều đang ăn mòn ngân sách;25-10 Hủy khoản đầu tư;18-24 Bạn bè giúp về tiền;22-24 Chi tiền theo lý trí hay theo cảm xúc;7-24 Tình cảm làm bạn mất tiền;10-24 Dừng một khoản chi vì tình cảm;1-24 Món quà bằng tiền từ người thân` };
const addContext = P => { const D = {}, T = {}; DIR_TEXT.trim().split('\n').forEach(l => { const [a, r] = l.split('|'); r.split(';').forEach(s => { const m = s.trim().match(/^(\d+) (.+)$/); if (m) D[a + '-' + m[1]] = m[2]; }); });
  for (const t in TOPIC_TEXT) { T[t] = {}; TOPIC_TEXT[t].trim().split(/[;\n]/).forEach(s => { const m = s.match(/^(\d+-\d+) (.+)$/); if (m) T[t][m[1]] = m[2]; }); } return { D, T }; };
// Những lá dễ nhầm, và chỗ khác nhau
const CONFUSE = [
  [[1, 27], 'Rider là tin mới do người đem tới, chưa chắc là bản chính thức. Letter là nội dung viết ra, gửi đích danh, đáng tin hơn.'],
  [[8, 10], 'Coffin là kết thúc đã thấy trước, chậm và trọn vẹn. Scythe là nhát cắt bất ngờ. Scythe cũng có thể là gặt hái, khi quanh nó toàn điều đã làm xong.'],
  [[11, 25], 'Cả hai đều lặp lại. Whip lặp mà nặng dần và khó đoán. Ring lặp đều đặn theo chu kỳ.'],
  [[11, 12], 'Whip là xung đột trực diện. Birds là lời qua tiếng lại, bực mình nhỏ và mau qua.'],
  [[14, 15, 34], 'Fox là tiền công, tiền đổi bằng sức. Bear là khoản lớn, của để dành. Fish là tiền luân chuyển, buôn bán.'],
  [[2, 9, 24], 'Clover vui thoáng qua. Bouquet là niềm vui được trao tặng, bền hơn. Heart là hạnh phúc từ tình cảm.'],
  [[4, 20], 'House là vòng tròn trong nhà. Garden là mọi vòng quan hệ bên ngoài.'],
  [[21, 7], 'Mountain chỉ đứng chắn, không hại bạn: vượt, đi vòng hoặc chờ. Snake thì có chủ ý, cần nhận ra đó là ai.']];
if (typeof module !== 'undefined') module.exports = { addContext, CONFUSE };
