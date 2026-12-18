# Thanotto Ep1 — Tổng hợp lỗi (nội bộ + ChatGPT + Claude), 2026-12-17

Phạm vi soi ngoài: ChatGPT bảng 1–18 (0:00–3:35.5), Claude bảng 19–26 (3:36–5:11.5). Đoạn 5:12–7:06 chỉ có soi nội bộ (DEFECT_REPORT.md, 41 lỗi). Jhon dừng soi ngoài 16:46.

## Lỗi nặng nhất, cả ba nguồn cùng chỉ
1. Thẻ tin nhắn/tranh chữ nhỏ, bị đầu nhân vật che: 1:40–2:00 (nội bộ), 1:26–1:29 chữ nhỏ (ChatGPT), 3:50–4:23 + 4:24–4:27.5 (Claude), 6:48–6:58 nút Reply bị che (nội bộ).
2. Xuyên vật thể: thân qua ghế/bàn/giường 2:18–3:26 (nội bộ), bà hàng xóm xuyên cửa 3:50.5–3:52 (Claude), tủ lòi qua mép tường 4:46–5:11 (Claude).
3. Chân chìm sàn/không ground-solve 1:06–1:16 và nhiều đoạn (nội bộ); Claude không kết luận được vì chân bị che.
4. Tay không chạm đích: kéo rèm 2:32, lau bàn 2:48–3:06, ngăn kéo 3:08–3:26 (nội bộ + ChatGPT), đĩa biến mất 4:18.5–4:19 (Claude).
5. Tư thế ngồi đọc như quỳ 2:02–2:16 (nội bộ); quay 180° trong 0.5s + ghế lệch thân 3:47–4:27 (Claude).
6. Nhảy sáng: tối đột ngột 0:49–0:52 (ChatGPT), giảm 19% độ sáng 4:45.5–4:46 (Claude).
7. Lộ mép bối cảnh phải khung 3:42–5:11, vùng phẳng 30–40% chiều ngang (Claude).
8. Phụ đề đè tay/chân/dụng cụ, tương phản thấp, dòng cụt (ChatGPT + Claude).
9. Khắc gỗ/súp/sổ tay không đọc được, thiếu miếng gỗ, muỗng như que (nội bộ 4:48–6:22; Claude xác nhận thiếu gỗ).
10. Màu da bà hàng xóm cam gắt, khăn đỏ hòa mặt 3:54–4:20 (nội bộ); hơi bánh vệt đen, râu lấm khăn (Claude).

## Thứ tự sửa đề xuất
Thẻ chữ overlay tiền cảnh phóng to → ground-solve chân + dựng lại tư thế ngồi/quay → khoảng trống ghế/bàn/cửa + cửa mở trước nhân vật → tiếp xúc tay-vật từng nhịp → cận cảnh khắc/súp/sổ → tường phải/mép bối cảnh → chuyển sáng mượt → phụ đề vùng an toàn → màu da/hơi/râu.

## Đoạn còn lại 5:12–7:06 (soi nội bộ 2026-12-17)

Phương pháp: xem trực tiếp sheet05_27–36 (mỗi khung 0,5 s), kiểm chứng khung gốc verify/f_412.jpg, khung frames05 tại 5:24 và 5:32, đo độ sáng trung bình quanh các điểm nhảy sáng. Đoạn này lặp lại gần như mọi mẫu lỗi của 0:00–5:11, cộng thêm lỗi liên tục đạo cụ mới.

### Nặng
1. **5:23.5→5:24 — bật tư thế/nhảy vị trí:** đang ngồi khắc ở giữa khung, 0,5 s sau đã đứng sát ghế bên phải, không có động tác đứng dậy hay đi. Lưng ghế che/xuyên vùng thân-chân, khăn quàng đè lên lưng ghế, ống quần chạm sàn không thấy giày (chân chìm/thiếu ground-solve như 1:06). Sửa: animate đứng dậy + bước tránh AABB ghế trong 20–30 khung, hoặc cắt cảnh có chủ đích kèm đổi góc máy; khóa đế giày bằng ground-solve mỗi khung.
2. **5:32–5:41.5 — ăn súp không đọc được:** muỗng là que mỏng chỉ xuống thảm, không có bát trên tay, muỗng không bao giờ tới miệng; hơi nồi là các quả cầu trắng đặc như trứng lơ lửng trước cửa (rõ nhất 5:32–5:32.5), nồi nằm trên tủ lòi vào vùng tường phẳng bên phải. Hai khối gối vàng, lưng ghế đè bên thân. Sửa: bát parent vào cổ tay trái, muỗng đi bát→miệng theo cung, hơi là sprite trong suốt nhỏ ngay trên nồi và tan dần; cận cảnh ăn.
3. **5:41.5→5:42 và 6:27.5→6:28 — điện thoại bật ra trên tay, muỗng/bút biến mất:** không có động tác cầm lên. Đồng thời **một điện thoại thứ hai nằm trên bàn cạnh giường suốt 5:42–6:58** (màn hình 07:00 thấy rõ ở khung gốc 6:52) trong khi Thanotto đang cầm điện thoại — lỗi liên tục đạo cụ. Sửa: một prop điện thoại duy nhất, animate tay với lấy từ bàn rồi mới hiện trên tay (attach tại khung tiếp xúc), ẩn bản trên bàn cùng khung đó.
4. **5:57.5→5:58 — nhảy sáng cứng:** độ sáng trung bình đo được 108,6 → 81,3 (−25%) trong một bước 0,5 s, quầng đèn bật lên, thẻ bài đăng và điện thoại biến mất, bút xuất hiện trên tay, tư thế đổi. Cùng mẫu lỗi cắt Sequence ở 0:49 và 4:46. Sửa: nội suy cường độ/màu đèn + nền 18–24 khung bằng interpolate(), đạo cụ vào/ra theo động tác tay.
5. **5:58–6:20 — viết sổ không thấy sổ:** 22 giây tay cầm bút vẫy trên thảm/gối, sổ và chữ "Day 1…" không xuất hiện trong khung, chân bị cắt khỏi khung dưới, hai khối gối vàng đọc như quỳ. Sửa: sổ trên bàn hoặc trên đùi nghiêng về máy quay, đầu bút chạm mặt giấy, chèn cận cảnh dòng chữ.
6. **6:20.5–6:27.5 — thẻ tin nhắn trốn sau đầu:** chỉ một vệt trắng mỏng ló ra bên trái đầu suốt 7 giây, miệng há cố định; điện thoại vẫn nằm trên bàn nên không rõ tiếng rung từ đâu. Sửa: thẻ ở lớp overlay tiền cảnh (depthTest=false/HUD) hoặc lệch hẳn khỏi bóng đầu, kèm điện thoại rung trên tay.
7. **6:51–6:58 — nút Reply bị đầu che đúng cao trào:** chỉ thấy chấm xanh và "Re…" ló sau đầu (kiểm chứng khung gốc f_412), hành động bấm trả lời không đọc được. Sửa: overlay tiền cảnh phóng to + cận cảnh ngón tay chạm nút Reply trên điện thoại.

### Trung bình
8. **5:12–5:23.5 — khắc gỗ:** khối gỗ cam nhỏ dưới phụ đề, dao/lưỡi dao và lá khắc không đọc được, phụ đề đè đúng tay và gỗ; tư thế gần như tĩnh 11 giây, chân cắt khỏi khung, đồng hồ bị cắt mép trên dần theo máy quay. Sửa: cận cảnh tay khắc, phụ đề vùng an toàn, chân trong khung.
9. **5:24–5:31.5 — đứng yên 7,5 giây** nhìn xuống, lưng ghế che thân, không nhịp hành động (nấu súp không được diễn). Sửa: rút ngắn hoặc thêm nhịp khuấy nồi/bưng bát.
10. **5:49.5 và 6:29.5 — thẻ mờ ma chồng lên kệ/đồng hồ** trong lúc fade-in, đọc như lỗi đồ họa. Sửa: fade kèm trượt từ phía điện thoại, tránh vùng kệ.
11. **5:50–5:57.5, 6:30–6:40 — thẻ bài đăng/bình luận nhỏ** trong cảnh rộng, chữ phụ phải phóng to mới đọc; điện thoại trên tay màn hình đen, ngón cái không gõ. Sửa: thẻ overlay phóng to kiểu Cảnh 1, màn hình điện thoại sáng có nội dung.
12. **6:40.5→6:41 — thẻ Willow & Pine thay thẻ cũ bằng cú bật,** tiêu đề bị cắt mép phải ("…Books and Decor" cụt), chữ phụ rất nhỏ, ván kệ cắt ngang đáy thẻ, đồng hồ bị cắt mép trên. Sửa: canvas thẻ rộng hơn + đệm chữ 30 px, overlay tiền cảnh, thẻ cũ trượt ra trước.
13. **Phụ đề đè hành động suốt đoạn:** đè tay/gỗ 5:13–5:23, đè điện thoại/tay/gối 6:28–6:53. Sửa: nâng bố cục để hành động nằm trên dải phụ đề, hoặc dời phụ đề khi hành động ở thấp.
14. **Mép bối cảnh phải khung 5:12–6:58:** vùng tường phẳng một màu chiếm khoảng 15–25% chiều ngang, không chân tường/đổ bóng, tủ nồi lòi vào vùng này 5:32–5:57. Cùng lỗi Claude chỉ ở 3:42–5:11, kéo dài tới hết phim. Sửa: thêm tường phải có chân tường hoặc thu hẹp góc máy.

### Nhẹ
15. **6:58–7:00 — mờ dần về đen** (độ sáng 85,0 → 8,5) nhưng thẻ Willow & Pine vẫn còn vệt ma trong lúc mờ; chữ kết "End of Episode 1 / See you on Day 2." ở 7:00.5–7:05.5 rất nhỏ, tương phản thấp trên nền đen. Sửa: tắt thẻ trước khi fade, chữ kết lớn gấp 2–3 lần.
16. **Suốt đoạn:** râu nhiễu trắng lấm xuống khăn xanh, tóc hai bên đọc như miếng đệm tai, tường/sàn ám cam, quần be ngả mù tạt sau grade — cùng ghi chú các đoạn trước.

### Kết luận đoạn còn lại
Không có loại lỗi mới về hình học, nhưng có hai lỗi liên tục mới (hai điện thoại cùng lúc; đạo cụ bật/biến mất không động tác) và một cú nhảy sáng −25% nữa. Mẫu lỗi thẻ chữ bị đầu che lặp lại ở đúng cao trào Reply 6:51–6:58, nên sửa overlay thẻ chữ vẫn là ưu tiên số một cho cả phim.
