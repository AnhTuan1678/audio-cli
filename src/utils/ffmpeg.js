const path = require('path');

const {
  FFMPEG_PATH,
  FFPROBE_PATH,
  DEFAULT_AUDIO_CODEC,
} = require('../constants');

let execaModule;
async function run(command, args) {
  if (!execaModule) ({ execa: execaModule } = await import('execa'));
  return execaModule(command, args);
}

/**
 * Build atempo filter
 * FFmpeg chỉ hỗ trợ 0.5 -> 2.0
 */
function buildAtempo(speed) {
  speed = Number(speed);

  if (speed <= 0) throw new Error('Speed must > 0.');

  if (speed === 1) return '';

  let filters = [];

  while (speed > 2) {
    filters.push('atempo=2');
    speed /= 2;
  }

  while (speed < 0.5) {
    filters.push('atempo=0.5');
    speed *= 2;
  }

  filters.push(`atempo=${speed}`);

  return filters.join(',');
}

/**
 * Convert sang mp3
 */
async function convert({
  input,
  output,
  album = '',
  artist = '',
  title = '',
  bitrate = '128k',
  speed = 1,
  codec = DEFAULT_AUDIO_CODEC,
}) {
  const args = ['-y', '-i', input];

  if (album) args.push('-metadata', `album=${album}`);

  if (artist) args.push('-metadata', `artist=${artist}`);

  if (title) args.push('-metadata', `title=${title}`);

  const filter = buildAtempo(speed);

  if (filter) args.push('-af', filter);

  args.push('-codec:a', codec, '-b:a', bitrate, output);

  await run(FFMPEG_PATH, args);
}

/** Update tags without transcoding audio. */
async function updateMetadata({ input, output, album = '', artist = '', title = '' }) {
  const args = ['-y', '-i', input, '-map', '0', '-codec', 'copy'];

  if (album) args.push('-metadata', `album=${album}`);
  if (artist) args.push('-metadata', `artist=${artist}`);
  if (title) args.push('-metadata', `title=${title}`);

  args.push(output);
  await run(FFMPEG_PATH, args);
}

/**
 * ffprobe json
 */
async function probe(file) {
  const { stdout } = await run(FFPROBE_PATH, [
    '-v',
    'quiet',

    '-print_format',
    'json',

    '-show_format',

    '-show_streams',

    file,
  ]);

  return JSON.parse(stdout);
}

/**
 * duration
 */
async function getDuration(file) {
  const info = await probe(file);

  return Number(info.format.duration || 0);
}

/**
 * bitrate
 */
async function getBitrate(file) {
  const info = await probe(file);

  return Number(info.format.bit_rate || 0);
}

/**
 * metadata
 */
async function getMetadata(file) {
  const info = await probe(file);

  return info.format.tags || {};
}

/**
 * codec
 */
async function getCodec(file) {
  const info = await probe(file);

  const stream = info.streams.find((x) => x.codec_type === 'audio');

  if (!stream) return '';

  return stream.codec_name;
}

/**
 * format duration
 */
function formatDuration(sec) {
  sec = Math.round(sec);

  const h = Math.floor(sec / 3600);

  const m = Math.floor((sec % 3600) / 60);

  const s = sec % 60;

  if (h)
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

  return `${m}:${String(s).padStart(2, '0')}`;
}

module.exports = {
  convert,
  updateMetadata,
  probe,
  getDuration,
  getBitrate,
  getMetadata,
  getCodec,
  buildAtempo,
  formatDuration,
};
