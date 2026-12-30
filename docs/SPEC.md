# Ma Sói: bản đặc tả

Trạng thái: **bản nháp**. Tài liệu mô tả app sau khi hoàn thiện. Ghi chú *(Hiện nay: …)* cho biết app đang khác ở đâu.

## 1. Triết lí

App thay thế **bộ bài giấy** và **người quản trò**, ngoài ra không thay gì khác. Mọi người ngồi cùng phòng vẫn chơi ma sói
truyền thống: nhắm mắt, nhìn nhau, tranh luận, nói dối và chỉ tay.

1. **App chỉ làm việc của bộ bài và quản trò:** chia vai, gọi đêm, giữ bí mật, áp dụng luật, công bố.
2. **Mắt nhìn nhau, không nhìn màn hình.** Chỉ cầm điện thoại khi cần, còn lại úp xuống bàn.
3. **App không chơi hộ:** không gợi ý, không chấm điểm nghi ngờ, không phân tích phiếu trong ván.
4. **Giữ nghi thức:** hé xem lá bài, "mời mọi người nhắm mắt", hồi hộp lúc trời sáng.

**Không làm:** chơi từ xa, chat, gọi thoại, tài khoản, lưu lịch sử hay thống kê, ghép người chơi ngẫu nhiên.

**Dành cho:** 4 đến 20 người trong cùng một phòng. Tối ưu cho khoảng 10 người, nhưng 20 người vẫn phải chơi tốt.

**Quy mô giai đoạn đầu:** 1 đến 2 nhóm quen biết, thường chỉ một hai ván cùng lúc. Ưu tiên ván chơi mượt và luật đúng, chưa tối ưu
cho nhiều người dùng. Góp ý sau mỗi buổi chơi quyết định việc làm tiếp theo.

## 2. Ai điều khiển ván chơi

| | Chưa ai chết: **app dẫn** | Đã có người chết: **quản trò dẫn** |
|---|---|---|
| Người dẫn chuyện | Giọng đọc của app, trên máy chủ phòng | Một người đã chết, gọi là quản trò |
| Lựa chọn ban đêm | Người được gọi bấm trên máy mình | Người chơi im lặng chỉ tay, quản trò chạm thẻ tên |
| Kết quả bỏ phiếu | Chủ phòng nhập | Quản trò nhập |
| Máy của người còn sống | Dùng vào ban đêm | Úp xuống bàn |

App dẫn **cho đến khi có quản trò**, không chỉ trong đêm đầu, vì đêm đầu và lần bỏ phiếu đầu có thể không ai chết.

### 2.1 Nhận vai trò quản trò
- Sau khi công bố có người chết, Thợ săn (nếu có) đã bắn xong và ván chưa kết thúc, app mời tất cả người đã chết. Ai nhận
  trước thì làm. Nếu không ai nhận, app dẫn tiếp và lời mời vẫn còn đó.
- Lời mời ghi rõ: **quản trò thấy vai của tất cả mọi người**.
- Chỉ bàn giao vào ban ngày, không bao giờ giữa đêm. Quản trò có thể giao lại cho một người đã chết khác.
- Người đã rời ván (§6.3) không được làm quản trò. Thợ săn chưa bắn xong cũng vậy.
- Nếu quản trò mất kết nối 60 giây, app mời những người đã chết khác. Sau 30 giây không ai nhận thì app dẫn tiếp: giữ các
  lựa chọn đã nhập và gọi lại vai đang gọi dở.
- Ván có bot thì app dẫn từ đầu đến cuối, vì bot không chỉ tay được.

### 2.2 Chủ phòng
- Chủ phòng chuẩn bị ván ở phòng chờ và nhập kết quả bỏ phiếu khi app dẫn. Máy của họ phát giọng dẫn chuyện.
- Chủ phòng có thể còn sống hoặc đã chết, và giao quyền cho người khác lúc nào cũng được. *(Hiện nay: chỉ có nút này ở
  phòng chờ.)*
- Nếu chủ phòng mất kết nối 60 giây, quyền chuyển cho người chơi thật đang kết nối đã vào phòng sớm nhất. *(Hiện nay: ván
  không có ai điều khiển cho đến khi họ quay lại.)*

## 3. Luật chơi

### 3.1 Các vai

| Vai | Năng lực |
|---|---|
| Ma sói | Mỗi đêm cả bầy giết một người. Các ma sói biết nhau. |
| Tiên tri | Mỗi đêm soi một người để biết họ có phải ma sói không. |
| Bảo vệ | Mỗi đêm bảo vệ một người, không được chọn cùng một người hai đêm liền. Được tự bảo vệ mình (tuỳ cài đặt). |
| Phù thủy | Mỗi ván có một bình cứu và một bình độc. Được dùng cả hai trong cùng một đêm. |
| Thợ săn | Khi chết, được bắn một người. |
| Thần tình yêu | Đêm đầu tiên, ghép đôi hai người. Được chọn chính mình. |
| Dân làng | Không có năng lực. |

App gợi ý bộ vai theo số người, chủ phòng có thể đổi. Phải có ít nhất một ma sói, và số ma sói phải ít hơn số người còn
lại.

### 3.2 Thứ tự ban đêm
Thần tình yêu (chỉ đêm đầu) → Ma sói → Tiên tri → Bảo vệ → Phù thủy. Chỉ gọi những vai có trong ván.

- **Phù thủy:** còn bình cứu thì được biết nạn nhân của ma sói. **Dùng bình cứu rồi thì không được biết nữa.** *(Hiện nay:
  luôn được biết.)*
- **Bảo vệ** chặn được ma sói, không chặn được bình độc.
- **Ma sói được chọn bất kì ai còn sống**, kể cả chính mình hoặc ma sói khác, ví dụ để trông vô tội nếu được Phù thủy hoặc
  Bảo vệ cứu. *(Hiện nay: không chọn được ma sói.)*
- **Ma sói không thống nhất:** khi quản trò dẫn, các ma sói tự ra hiệu để thống nhất. Khi app dẫn, người bị chọn nhiều nhất
  là nạn nhân; nếu bằng nhau thì chọn ngẫu nhiên.
- **Hết giờ mà chưa chọn** thì coi như không làm gì.

### 3.3 Cặp đôi
- Không gọi cặp đôi dậy. Ngay khi lượt của Thần tình yêu kết thúc, lá bài của mỗi người hiện **người yêu là ai và vai của
  người đó**. *(Hiện nay: chỉ hiện tên.)*
- Họ thấy điều này ở lần xem bài kế tiếp: ngay trong đêm nếu vai của họ được gọi, nếu không thì vào buổi sáng. Máy không kêu,
  không rung, không đổi độ sáng, và dòng chữ chỉ hiện khi đang giữ lá bài, nên người bên cạnh không nhận ra.
- Sáng đầu tiên, app mời **cả làng** xem lại bài, để cặp đôi không bị lộ vì cầm máy lên xem.
- Thần tình yêu biết cặp đôi là ai nhưng không biết vai của họ (trừ khi tự ghép mình).
- Một người chết thì người kia chết theo.

### 3.4 Người chết
- Buổi sáng công bố ai đã chết, không bao giờ nói là do ma sói hay do bình độc.
- **Mặc định không lộ vai người chết.** Chủ phòng có thể bật lộ vai. *(Hiện nay: mặc định là lộ.)* Dù cài đặt thế nào, Thợ
  săn bắn thì ai cũng biết đó là Thợ săn.
- Những người chết khác chỉ thấy vai của mọi người nếu bật cài đặt "Người chết thấy vai của mọi người" (mặc định bật). Quản
  trò thì luôn thấy.

### 3.5 Bỏ phiếu
Cả làng chỉ tay cùng một lúc và tự đếm. Nếu hoà thì chỉ tay lại, chỉ chọn giữa những người bằng phiếu; vẫn hoà thì không ai
bị loại. Làng cũng có thể quyết định không loại ai.

### 3.6 Điều kiện thắng
Xét sau khi mọi cái chết và phát bắn của Thợ săn đã xong, theo thứ tự:
1. Không còn ai sống: không ai thắng.
2. Hai người cuối cùng là cặp đôi thuộc hai phe: cặp đôi thắng.
3. Không còn ma sói: dân làng thắng.
4. Số ma sói bằng hoặc nhiều hơn số người còn lại: ma sói thắng.

## 4. Diễn biến ván chơi

### 4.1 Phòng chờ và chia bài
Người chơi vào bằng mã 4 chữ cái hoặc link. Chủ phòng chọn vai và luật rồi bắt đầu. Trước đó, chủ phòng nghe thử giọng đọc;
nếu máy không có giọng cho ngôn ngữ đang chọn, app báo để đổi người khác làm chủ phòng. Nhóm đông thì app khuyên nối loa
Bluetooth.

Chủ phòng có thể kéo thả tên theo **thứ tự chỗ ngồi**. Thẻ tên ở mọi màn hình đều theo thứ tự này, nên quản trò nhìn quanh vòng
người chơi là tìm được thẻ. Nếu bỏ qua bước này, tên xếp theo thứ tự vào phòng.

Người chơi **giữ** lá bài để xem, thả ra là úp lại. *(Hiện nay: chạm để lật, chạm lần nữa để úp.)*

### 4.2 Đêm do app dẫn
Mỗi lượt gọi có ba phần: lời gọi dậy ("Phù thủy, mở mắt"), khoảng thời gian cố định để chọn, rồi lời mời nhắm mắt kèm một
khoảng lặng ngắn để mọi người kịp nhắm mắt trước lượt sau.

| Lượt gọi | Thời gian để chọn (con số ban đầu, chỉnh khi chơi thử) |
|---|---|
| Thần tình yêu (đêm đầu) | 30 giây |
| Ma sói | 40 giây |
| Tiên tri | 20 giây |
| Bảo vệ | 20 giây |
| Phù thủy | 30 giây |
| Khoảng lặng sau mỗi lời mời nhắm mắt | 5 giây |

- **Vai nào có trong ván cũng luôn được gọi đủ thời gian**, kể cả khi đã chết, đã hết thuốc hoặc đã chọn xong. *(Hiện nay:
  mọi người trả lời xong là chuyển lượt, nên Phù thủy còn sống thì lượt đó lâu hơn thấy rõ.)*
- Ban đêm không hiện số người đã xong, không có âm báo, không rung.
- Các ma sói thấy lựa chọn của nhau trên máy. Tiên tri thấy kết quả trên máy ngay trong lượt của mình.
- Nếu máy phát giọng đọc mất kết nối, đêm **tạm dừng**; có chủ phòng trở lại thì gọi lại lượt đang dở.
- Màn hình của người còn sống luôn bật, tối và sáng như nhau, dù có được gọi hay không.

### 4.3 Đêm do quản trò dẫn
Máy của quản trò là một kịch bản, mỗi lần một bước: câu cần đọc to, ai đang giữ vai đó, các thẻ tên để chọn và nút Tiếp. Quản trò
quyết định nhịp độ.

- **Quản trò không phải gõ gì.** Quản trò chạm vào thẻ tên của người được chỉ, chạm lần nữa để bỏ chọn. Chỉ chạm được những
  tên hợp lệ. Lượt của Phù thủy có thêm nút "Cứu" và "Không đầu độc".
- Server lo phần luật: từ chối lựa chọn sai luật, nhớ thuốc đã dùng và tính ai chết.
- Với Tiên tri, màn hình hiện kết quả, quản trò gật hoặc lắc đầu.
- Với Phù thủy, quản trò chỉ vào nạn nhân, nhưng chỉ khi Phù thủy còn bình cứu.
- Nếu vai đã chết hoặc hết thuốc, app nhắc quản trò vẫn gọi và chờ khoảng 15 giây. Nếu ván có lộ vai người chết thì được bỏ
  qua vai đã chết, vì ai cũng biết rồi.
- Nút **Lùi** quay lại từng bước một, dùng được cho đến khi công bố buổi sáng.

### 4.4 Ban ngày
1. Công bố ai đã chết, rồi Thợ săn bắn nếu có. Nếu ván có Thần tình yêu, sáng đầu tiên cả làng xem lại bài (§3.3).
2. Thảo luận, có thể đặt đồng hồ. Hết giờ thì app báo, nhưng **không ép** bỏ phiếu.
3. Chủ phòng hoặc quản trò bắt đầu bỏ phiếu: "3, 2, 1, chỉ tay!"
4. Người đó chạm chọn **một kết quả**: thẻ tên của người bị loại, hoặc "Không ai". App không ghi ai chỉ ai.
5. Mọi máy hiện kết quả trong 8 giây kèm nút **"Sai rồi"**. Bấm nút này thì quay lại bước 4 và hiện tên người phản đối. Hết 8
   giây, người bị loại mới thực sự chết.

*(Hiện nay: ai cũng bỏ phiếu trên máy mình và app công bố toàn bộ phiếu.)*

### 4.5 Hết ván
Mọi người thấy tất cả các vai và phần tổng kết từng đêm: mỗi lựa chọn, mỗi cái chết và người bị loại mỗi ngày. Chủ phòng có
thể bắt đầu ván mới với cùng nhóm người.

### 4.6 Màn hình

**Điện thoại chính là lá bài.** Khi không có gì để chọn, máy chỉ hiện mặt sau lá bài. Yêu cầu chỉ hiện lên khi người đó phải
hành động, và biến mất khi xong.

| Lúc nào | Máy hiện gì |
|---|---|
| Không có việc | Mặt sau lá bài. Giữ để xem mặt trước. |
| Đang giữ lá bài | Vai với biểu tượng lớn, một dòng về năng lực, và những gì chỉ người này biết: đồng bọn ma sói, người yêu, kết quả đã soi |
| Được gọi trong đêm | Một câu hỏi, các tên có thể chọn, nút Xác nhận |
| Thợ săn chết | Như trên, thêm nút "Không bắn" |
| Công bố (người chết, kết quả bỏ phiếu) | Một câu trong 8 giây, rồi trở lại lá bài |
| Chủ phòng vào ban ngày | Lá bài và một nút "Bắt đầu bỏ phiếu" |
| Đã chết | "Bạn đã chết", kèm lời mời làm quản trò nếu còn |
| Quản trò | Chỉ bước hiện tại của kịch bản |
| Hết ván | Phe thắng và các vai; bấm vào mới mở tổng kết |

- **Mỗi lúc một việc:** mỗi màn hình chỉ có một câu hỏi hoặc một câu thông báo, một nút chính, và không phải cuộn dù có 20 tên.
- **Không thường trực hiện danh sách người chơi, diễn biến, bộ đếm hay luật** trong ván. *(Hiện nay: tất cả nằm trên một trang
  dài.)*
- **Một menu nhỏ** chứa những việc hiếm khi dùng: ai cũng có đổi ngôn ngữ và rời ván; chủ phòng hoặc quản trò có thêm giao
  quyền, đánh dấu người đã rời ván, tạm dừng và kết thúc ván.
- Đồng hồ thảo luận chỉ hiện trên máy chủ phòng hoặc quản trò.
- Phòng chờ chỉ hiện mã phòng, tên người chơi và nút Bắt đầu. Phần vai và luật được gập lại, vì bộ vai gợi ý đã đủ cho hầu
  hết các ván.
- Ban đêm, lá bài và câu hỏi dùng cùng màu tối và cùng độ sáng (§4.2).

## 5. Giữ bí mật

Đây là tính năng cốt lõi. Mỗi máy chỉ nhận những gì người chơi đó được biết: gửi xuống rồi giấu trên trang là chưa đủ.

| Thông tin | Ai nhận được |
|---|---|
| Vai của mình | Chính mình |
| Bầy sói, và lựa chọn của bầy (khi app dẫn) | Các ma sói |
| Kết quả soi | Tiên tri đó, và quản trò đang dẫn |
| Nạn nhân, trước khi trời sáng | Phù thủy khi còn bình cứu, và quản trò |
| Cặp đôi là ai | Cặp đôi và Thần tình yêu |
| Vai của một người trong cặp đôi | Người yêu của họ |
| Vai của người chết | Mọi người, nếu bật lộ vai |
| Tất cả | Quản trò; người chết nếu cài đặt cho phép; mọi người khi hết ván |

- **Thời gian:** trong đêm do app dẫn, độ dài và lời đọc chỉ phụ thuộc vào bộ vai và số thứ tự của đêm, cộng thời gian tạm dừng
  nếu có.
- **Đêm do quản trò dẫn:** máy của người còn sống chỉ nhận được "ban đêm", không biết đang gọi vai nào hay đến đâu rồi.
- **Vào lại ván** không bao giờ giao vai cho người khác khi chưa có người duyệt (§6.2).

## 6. Mất kết nối và rời ván

### 6.1 Kết nối lại trên cùng máy
Máy lưu một mã bí mật cho chỗ của người chơi và tự động vào lại. Máy **chỉ** bỏ chỗ khi server báo phòng hoặc người chơi không
còn tồn tại.

*(Hiện nay: kết nối bị từ chối vì bất kì lí do gì, kể cả lỗi tạm thời của server hoặc proxy, cũng làm mất mã bí mật. Người
chơi không vào lại được nữa, vì ván đang chạy không nhận người vào.)*

### 6.2 Vào lại bằng tên cũ
Khi mất mã bí mật, đổi trình duyệt hoặc đổi máy:
1. Người chơi nhập mã phòng và tên cũ. Chỉ được nếu chỗ đó đang **mất kết nối**.
2. Quản trò, hoặc chủ phòng nếu chưa có quản trò, được hỏi "Đây có đúng là An không?" rồi đồng ý hoặc từ chối.
3. Nếu đồng ý, chỗ đó nhận **mã bí mật mới**, mã cũ hết tác dụng. Vai, những gì đã biết và tình trạng sống chết được giữ nguyên.

Nếu người mất kết nối là chủ phòng, chủ phòng mới sẽ duyệt (§2.2). Trong đêm do app dẫn, yêu cầu phải chờ đến sáng, để không
màn hình nào gây chú ý. *(Hiện nay: bị từ chối với thông báo "Ván này đã bắt đầu".)*

### 6.3 Rời ván
- Người chơi có thể rời giữa ván sau khi xác nhận. Họ được tính là đã chết; app công bố ngay nếu là ban ngày, hoặc vào buổi sáng
  nếu là ban đêm.
- Thợ săn rời ván thì không được bắn. Một người trong cặp đôi rời ván thì người kia không chết theo.
- App không bao giờ tự loại người mất kết nối. Chủ phòng hoặc quản trò có thể đánh dấu là họ đã rời ván.

## 7. Ràng buộc kĩ thuật

- Một server Python, chỉ dùng thư viện chuẩn; HTML, CSS và JavaScript thuần. Không thêm thư viện khi chạy.
- Server không gọi ra ngoài, không ghi đĩa. Ván chơi nằm trong bộ nhớ, khởi động lại là mất.
- Server tạo dữ liệu riêng cho từng người chơi và gửi bằng Server-Sent Events; hành động gửi bằng HTTP POST.
- Giọng đọc dùng tính năng chuyển văn bản thành giọng nói của điện thoại. Có đầy đủ tiếng Anh và tiếng Việt.
- Giữ màn hình sáng bằng wake lock nếu trình duyệt hỗ trợ; nếu không, app nhắc người chơi chỉnh thời gian tự khoá máy.
- Một server duy nhất là đủ cho giai đoạn đầu; không làm gì thêm để mở rộng quy mô.
- Giữ các giới hạn hiện có để chống lạm dụng: 300 phòng, 20 người mỗi phòng, 600 kết nối cùng lúc, 4 KB mỗi yêu cầu, giới hạn tần suất theo IP.

## 8. Tiêu chí nghiệm thu

Giữ các kiểm tra hiện có: ván ngẫu nhiên chạy được đến hết, không máy nào nhận vai không được biết, hiển thị được cả hai ngôn
ngữ. Thêm mới:

- Khi app dẫn, các đêm có cùng bộ vai và cùng số thứ tự dài bằng nhau, dù Phù thủy còn sống, đã chết hay hết thuốc, và dù người
  chơi có trả lời hay không.
- Sau lượt của Thần tình yêu, máy của mỗi người trong cặp đôi có tên và vai của người yêu; máy của Thần tình yêu có hai tên nhưng
  không có vai, trừ khi tự ghép mình; máy của những người còn sống khác không cho thấy có ai đang yêu.
- Ma sói chọn được chính mình hoặc đồng bọn; nạn nhân đó được bảo vệ, được cứu hoặc chết như mọi nạn nhân khác.
- Khi bình cứu đã dùng, máy của Phù thủy không nhận được nạn nhân.
- Trong đêm do quản trò dẫn, dữ liệu gửi đến máy người còn sống giống hệt nhau ở mọi bước.
- Chỉ người đã chết và đã nhận lời mới thành quản trò. Quản trò mất kết nối thì ván vẫn chơi được đến hết.
- Có người phản đối thì kết quả bỏ phiếu bị huỷ, và không ai chết trước khi hết 8 giây.
- Người còn sống không có việc gì chỉ thấy mặt sau lá bài; yêu cầu chỉ hiện khi còn trả lời được.
- Với 20 người, mọi câu hỏi đều vừa một màn hình điện thoại nhỏ, không phải cuộn.
- Lỗi tạm thời của server không làm mất chỗ.
- Vào lại phải được duyệt, không được nếu chỗ đó đang kết nối, và làm mã bí mật cũ hết tác dụng.
- Thẻ tên theo đúng thứ tự chỗ ngồi ở mọi màn hình.
- Chủ phòng mất kết nối thì quyền được chuyển, và người rời giữa ván không bao giờ làm ván bị kẹt.

**Chơi thử** với khoảng 10 người trước khi chốt thiết kế ban đêm: thời gian mỗi lượt, các khoảng lặng, độ to của giọng đọc, ánh sáng
màn hình trong phòng tối, và quản trò có theo kịch bản nhanh được không.

## 9. Lộ trình

Sau mỗi bước, app vẫn chơi được bình thường.

1. **Kết nối:** không mất chỗ khi có lỗi tạm thời, vào lại khi được duyệt, chuyển chủ phòng, rời giữa ván.
2. **Đêm do app dẫn:** gọi lần lượt với thời gian cố định, giọng đọc đầy đủ, luật mới cho Phù thủy, màn hình lá bài (§4.6). Bỏ kiểu
   đêm hiện nay, khi mọi người cùng bấm và người ngủ chạm vào ngôi sao.
3. **Ban ngày:** giữ để xem bài, chỉ tay bỏ phiếu rồi nhập một kết quả và cho phản đối, mặc định không lộ vai người chết.
4. **Quản trò:** thứ tự chỗ ngồi, lời mời, kịch bản, lùi bước, bàn giao và phương án dự phòng.
5. **Tổng kết** cuối ván.
6. **Để sau:** thêm hai hoặc ba vai từ bộ bài giấy cho nhóm trên 14 người, vì ở cỡ đó bộ vai gợi ý phần lớn là dân làng.
