# audio-cli

CLI xử lý audio dựa trên FFmpeg: chuyển đổi sang MP3, đặt metadata, chuẩn hóa tên file và xem thông tin audio.

Yêu cầu: Node.js 18 trở lên. FFmpeg được đóng gói cùng ứng dụng, không cần cài riêng.

## Cài đặt

### Dùng bản mã nguồn hiện tại

Tại thư mục dự án, cài dependencies và liên kết CLI vào hệ thống:

```powershell
cd D:\audio-cli
npm install
npm link
```

Sau đó có thể dùng `audio-cli` trong bất kỳ thư mục nào:

```powershell
audio-cli --help
audio-cli --version
```

Để bỏ liên kết cài đặt cục bộ:

```powershell
npm unlink -g audio-cli
```

### Cài từ npm

Sau khi package đã được publish lên npm, cài toàn cục bằng:

```powershell
npm install -g audio-cli
audio-cli --help
```

## Cách dùng

Cú pháp chung:

```powershell
audio-cli <lệnh> <file-hoặc-thư-mục> [tùy-chọn]
```

Nếu đường dẫn có khoảng trắng, đặt trong dấu ngoặc kép. Dùng `--help` sau mỗi lệnh để xem đầy đủ tùy chọn:

```powershell
audio-cli convert --help
audio-cli metadata --help
```

## Ví dụ

```powershell
# Chuyển một file hoặc thư mục audio sang MP3
audio-cli convert ./Novel --output ./output --album "Tiên Nghịch" --speed 1.5 --bitrate 192k

# Duyệt thư mục con, giữ file gốc và xem trước kết quả
audio-cli convert ./Novel --recursive --keep --dry-run

# Chuẩn hóa tên file (không ghi đè nếu trùng tên, trừ khi có --force)
audio-cli rename ./Novel --recursive

# Ghi metadata, giữ nguyên codec audio
audio-cli metadata ./Novel --album "Tiên Nghịch" --artist "Audio Team" --title-from-filename --recursive

# Xem codec, thời lượng, bitrate, kích thước và metadata
audio-cli info ./Novel/chapter-01.mp3
```

## Lưu ý an toàn

- `convert` xóa file gốc sau khi chuyển đổi, trừ khi thêm `--keep`.
- Nên chạy với `--dry-run` trước khi xử lý cả thư mục.
- Khi input đã là MP3 và output trùng chính tệp đó, CLI dùng tệp tạm để bảo vệ dữ liệu nguồn.
