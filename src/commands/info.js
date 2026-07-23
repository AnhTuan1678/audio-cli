const path = require('path');
const { isFile, isAudio, resolveInput, fileSize } = require('../utils/file');
const { probe, formatDuration } = require('../utils/ffmpeg');

module.exports = async function infoCommand(input) {
  try {
    if (!isFile(input) || !isAudio(input))
      throw new Error('Đầu vào phải là một file audio.');
    const [file] = await resolveInput(input);
    const data = await probe(file);
    const stream =
      data.streams.find((item) => item.codec_type === 'audio') || {};
    const tags = data.format.tags || {};
    const bitrate = Number(data.format.bit_rate || 0);
    console.log(`Tệp: ${path.basename(file)}`);
    console.log(`Định dạng: ${data.format.format_name || 'không rõ'}`);
    console.log(`Codec: ${stream.codec_name || 'không rõ'}`);
    console.log(
      `Thời lượng: ${formatDuration(Number(data.format.duration || 0))}`
    );
    console.log(
      `Bitrate: ${bitrate ? `${Math.round(bitrate / 1000)} kbps` : 'không rõ'}`
    );
    console.log(`Kích thước: ${(fileSize(file) / 1024 / 1024).toFixed(2)} MB`);
    if (Object.keys(tags).length) {
      console.log('Siêu dữ liệu:');
      for (const [key, value] of Object.entries(tags))
        console.log(`  ${key}: ${value}`);
    }
  } catch (error) {
    console.error(`Lỗi: ${error.message}`);
    process.exitCode = 1;
  }
};
