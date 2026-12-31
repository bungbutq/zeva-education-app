# Âm thanh Zeva

Game phát nhạc sau lần chạm hoặc nhấn phím đầu tiên. Mức âm lượng lưu trên trình duyệt ở `zeva.audio.v1`. Nút loa trong trận tiếp tục dùng tùy chọn riêng của Đấu trường.

Ba bản nhạc không lời và chất liệu âm thanh phép thuật được tạo riêng với Sound. `village.mp3` là nhạc căn cứ dài 48 giây và `tournament.mp3` là nhạc thi đấu dài 32 giây. Khi quay hoặc thử chiêu, game hạ nhạc nền để nghe rõ hiệu ứng.

Ba banner ở Tế đàn cùng dùng “Thiên hà” (`altar.mp3`, vòng lặp 18,2 giây). Tiếng mở `wish-open` chỉ vang một lần khi vào Tế đàn. Nhạc tiếp tục khi chuyển banner, xem chi tiết, lịch sử, thống kê, quay và mở kết quả. Rời Tế đàn sẽ phát tiếp nhạc căn cứ từ vị trí đã dừng. Thanh Nhạc nền trong Cài đặt điều chỉnh âm lượng cả ba bản.

Ba bản nghe thử ở `Xem-truoc/Nhac-Te-dan` đều có tiếng mở Tế đàn ở đầu. Bản `03-Thien-ha-loop` dùng phần nhạc từ giây 4 đến giây 22,2 của bản nghe thử số 3, bỏ các lớp hiệu ứng mở và làm mượt điểm nối vòng. Bản MP3 trong game được tăng 7 dB từ WAV này. Khi xem banner, nhạc phát ở mức người chơi đã chọn. Khi sao rơi, nhạc giảm còn 34% mức đó. Game phát riêng tiếng vào Tế đàn và tiếng chuyển banner.

## Nguồn hiệu ứng

Các mẫu âm được cắt, chỉnh cao độ, phối lớp và cân âm lượng. Ba bộ mẫu của Kenney dùng giấy phép [CC0](https://creativecommons.org/publicdomain/zero/1.0/).

| Nguồn | Mẫu sử dụng |
| --- | --- |
| [Kenney · Interface Sounds](https://kenney.nl/assets/interface-sounds) | click_003, drop_002, glass_004, glass_005, pluck_001, select_002, confirmation_001, back_001 |
| [Kenney · RPG Audio](https://kenney.nl/assets/rpg-audio) | cloth2, bookOpen, bookFlip1–3, bookClose, handleCoins, handleCoins2, drawKnife1, knifeSlice2 |
| [Kenney · Impact Sounds](https://kenney.nl/assets/impact-sounds) | impactWood_light_000, impactWood_medium_001, footstep_snow_001, impactMining_000, impactMining_002–004, impactPunch_heavy_002, impactPunch_medium_003, impactGeneric_light_001, impactBell_heavy_000–002 |
| Sound | Gió cuộn, sao bay, mở thẻ, tinh thể, quầng sáng, mưa tiền, sách phép, chuông, ấn giáng, laze, sấm sét, gió tuyết, gió xé, lửa và va chạm |

## Tích hợp

Các hiệu ứng nộ của boss Thám hiểm dùng âm thanh tạo riêng bằng Sound. Tam ảnh phân thân mở đầu với `arc` khi tụ Thảo. Sau 1,2 giây, `skills/boss-shadowSpin.mp3` dài 3,4 giây bắt đầu phát cùng tiếng gậy và va đập từng nhịp trong `monkey-motion.js`. Ba boss còn lại dùng `boss-bubbles`, `boss-fissure` và `boss-howl`. Thời điểm phát, tốc độ và âm lượng nằm trong `bossRageSounds` ở `explore-fx.js`.

`audio.js` điều phối nhạc và hiệu ứng. `summon-fx.js` dùng đồng hồ của hoạt ảnh để phát tiếng sao. `summon.js` phát tiếng mở thẻ theo độ hiếm. Các bản thu riêng cho chiêu nộ tiếp tục nằm trong `assets/arena`.

Chạy `node tools/build.cjs` để nhúng MP3 vào `Zeva-Can-Cu.html`. Chạy `node tools/audio-test.cjs` để kiểm tra trình phát trên cả hai bản game với Chrome và Playwright.

## Tế đàn

`wish-open` phát khi mở Tế đàn và `wish-banner` khi chuyển banner. `arc`, `blue`, `violet`, `gold` và `flyby` bám theo các mốc sao rơi. Mỗi thẻ phát `wish-turn` lúc bắt đầu mở. Khi hoạt ảnh `wish-unveil` hiện màu, `wish-hero-3`, `wish-hero-4` hoặc `wish-hero-5` phát theo độ hiếm. Chuyển thẻ sẽ ngắt tiếng cũ. Tắt chuyển động sẽ phát trực tiếp tiếng hiện màu.

Để xuất lại ảnh nhận nhân vật từ các lớp hình gốc, chạy `node tools/ready-portraits.cjs --summon` trước khi đóng gói. Ảnh lớn 1440 × 1560 nằm ở `assets/roster/summon`. Bảng chọn vẫn dùng ảnh thu nhỏ trong `assets/roster/prepare`.

## Âm thanh chiêu 1

Mỗi cặp `skills/<id>-cast.mp3` và `skills/<id>-hit.mp3` gồm phần lấy đà và phần trúng đòn. Các bản phối kết hợp âm thanh của Sound, hiệu ứng tổng hợp và mẫu bước chân, vải, kim loại, gỗ, thủy tinh từ ba bộ Kenney ở trên. Dê Ba Phải dùng bộ tiếng theo phương tiện có sẵn trong `assets/arena`.

`non-motion.js` phát tiếng theo thời điểm va chạm trong màn thử chiêu. Trong trận, `arena-battle.js` nạp trước âm thanh của hai đội, điều chỉnh tốc độ và phát theo sự kiện trúng đòn. Chạy `node tools/skill-sounds-test.cjs` để kiểm tra số lần phát cho 30 nhân vật.

## Âm thanh chiêu nộ

`rage-motion.js` phát đoạn `-cast.mp3` qua cả cảnh giới thiệu và đường bay. Khi trúng đích, game chuyển sang `-hit.mp3` một lần cho cả đội hình. Bấm bỏ qua sẽ tua thẳng đến phần bay của chiêu.

| Nhân vật | Tên tệp trong `assets/arena` | Nhịp sau hoạt ảnh ở tốc độ ×1 |
| --- | --- | --- |
| Dê Thần Tài | `fortune-cast`, `fortune-hit` | Tiền bay 0,50 giây rồi trúng 5 lần cách nhau 0,18 giây |
| Dê Mọt Sách | `mot-sach-cast`, `mot-sach-hit` | Sóng âm trúng sau 0,68 giây. Bản phối giữ tiếng gầm gốc từ `mot-sach-roar.mp3` |
| Dê Đạo Sĩ | `dao-si-cast`, `dao-si-hit` | Ấn giáng sau 0,87 giây |

Chạy `node tools/ultimate-audio-test.cjs` để kiểm tra ba chiêu khi xem thử, xem lại, bỏ qua, đóng và đấu ở tốc độ ×2.

### Khám phá và mở rương

Các đoạn thu riêng bằng Sound gồm tiếng mở rương `chest-open.mp3`, vật phẩm chạm đất `loot-land.mp3`, rương vỡ `chest-break.mp3` và cách đọc từng từ tiếng Anh trong `vocab/`. Từ vựng dùng tên tệp trùng đáp án trong `valley.realm.words`. Trò chơi phát tiếng rơi khi nhóm vật phẩm đầu tiên chạm đất và dừng âm thanh khi rời khung.
