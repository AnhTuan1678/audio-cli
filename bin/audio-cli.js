#!/usr/bin/env node

const { Command, Help } = require('commander');
const pkg = require('../package.json');

const convertCommand = require('../src/commands/convert');
const renameCommand = require('../src/commands/rename');
const metadataCommand = require('../src/commands/metadata');
const infoCommand = require('../src/commands/info');

class VietnameseHelp extends Help {
  formatHelp(cmd, helper) {
    return super
      .formatHelp(cmd, helper)
      .replace(/^Usage:/gm, 'Cách dùng:')
      .replace(/^Options:/gm, 'Tùy chọn:')
      .replace(/^Global Options:/gm, 'Tùy chọn chung:')
      .replace(/^Commands:/gm, 'Lệnh:')
      .replace(/^Arguments:/gm, 'Tham số:')
      .replace(/\[options\]/g, '[tùy chọn]')
      .replace(/\[command\]/g, '[lệnh]')
      .replace(/output the version number/g, 'Hiển thị phiên bản')
      .replace(/\(default:/g, '(mặc định:');
  }
}

class VietnameseCommand extends Command {
  createCommand(name) {
    return new VietnameseCommand(name);
  }

  createHelp() {
    return new VietnameseHelp();
  }
}

const program = new VietnameseCommand();

program
  .name('audio-cli')
  .description('Công cụ xử lý audio: chuyển đổi, đổi tên, cập nhật metadata và xem thông tin.')
  .version(pkg.version)
  .helpOption('-h, --help', 'Hiển thị trợ giúp cho lệnh')
  .helpCommand('help [lệnh]', 'Hiển thị trợ giúp cho một lệnh')
  .addHelpText(
    'before',
    `
Cách dùng: audio-cli <lệnh> <file-hoặc-thư-mục> [tùy-chọn]
`
  );

//
// Convert
//
program
  .command('convert')
  .description('Chuyển file audio sang định dạng mong muốn')
  .argument('<input>', 'Tệp hoặc thư mục đầu vào')
  .option('-o, --output <dir>', 'Thư mục lưu kết quả')
  .option('-a, --album <name>', 'Tên album')
  .option('-s, --speed <number>', 'Tốc độ phát', '1')
  .option('-b, --bitrate <bitrate>', 'Bitrate đầu ra', '128k')
  .option('-e, --ext <ext>', 'Phần mở rộng đầu ra', 'mp3')
  .option('-r, --recursive', 'Quét cả thư mục con')
  .option('-k, --keep', 'Giữ lại file gốc')
  .option('-f, --force', 'Ghi đè kết quả đã có')
  .option('--no-clean-name', 'Giữ nguyên tên file')
  .option('--dry-run', 'Xem trước, không chuyển đổi')
  .option('-v, --verbose', 'Hiển thị chi tiết')
  .action(convertCommand);

//
// Rename
//
program
  .command('rename')
  .description('Chuẩn hóa tên các file audio')
  .argument('<input>', 'Tệp hoặc thư mục đầu vào')
  .option('-r, --recursive', 'Quét cả thư mục con')
  .option('-f, --force', 'Ghi đè nếu tên mới đã tồn tại')
  .action(renameCommand);

//
// Metadata
//
program
  .command('metadata')
  .description('Cập nhật metadata mà không đổi codec audio')
  .argument('<input>', 'Tệp hoặc thư mục đầu vào')
  .option('-a, --album <name>', 'Tên album')
  .option('-A, --artist <artist>', 'Tên nghệ sĩ')
  .option('--title-from-filename', 'Dùng tên file làm tiêu đề')
  .option('-r, --recursive', 'Quét cả thư mục con')
  .action(metadataCommand);

//
// Info
//
program
  .command('info')
  .description('Xem codec, thời lượng, bitrate và metadata')
  .argument('<input>', 'Tệp audio cần xem')
  .action(infoCommand);

//
// Help examples
//
program.addHelpText(
  'after',
  `

Ví dụ:

  # Chuyển đổi một thư mục audio sang MP3
  audio-cli convert ./Novel --output ./output --keep

  # Tăng tốc, ghi metadata và quét thư mục con
  audio-cli convert ./Novel --speed 1.5
  audio-cli convert ./Novel --album "Tiên Nghịch"
  audio-cli convert ./Novel -r

  # Chuẩn hóa tên file hoặc cập nhật metadata
  audio-cli rename ./Novel
  audio-cli metadata ./Novel --album "Tiên Nghịch"

  # Xem thông tin một file
  audio-cli info chapter01.mp3

Gợi ý: dùng "audio-cli <lệnh> --help" để xem tùy chọn của từng lệnh.
`
);

program.parse();
