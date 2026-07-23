const path = require('path');

const AUDIO_EXTENSIONS = [
  '.mp3',
  '.m4a',
  '.aac',
  '.wav',
  '.flac',
  '.ogg',
  '.opus',
  '.wma',
  '.aiff',
  '.alac',
  '.ape',
  '.amr',
  '.3gp',
  '.webm',
];

const DEFAULT_OPTIONS = {
  album: '',
  artist: '',
  speed: 1,
  bitrate: '128k',
  ext: 'mp3',
  recursive: false,
  keep: false,
  force: false,
  cleanName: true,
  dryRun: false,
  verbose: false,
  output: null,
};

const DEFAULT_METADATA = {
  album: '',
  artist: '',
  title: '',
};

const DEFAULT_AUDIO_CODEC = 'libmp3lame';

const VALID_BITRATES = ['64k', '96k', '128k', '160k', '192k', '256k', '320k'];

const WINDOWS_INVALID_CHARS = /[<>:"/\\|?*\x00-\x1F]/g;

const CLEAN_FILENAME_REGEX =
  /[^a-zA-Z0-9\u00C0-\u1EF9\u2E80-\u9FFF \-_.(),;:'"!@#$%^&=+*[\]{}]/g;

const DEFAULT_OUTPUT_EXTENSION = '.mp3';

const IS_WINDOWS = process.platform === 'win32';

const FFMPEG_PATH = require('ffmpeg-static');

const FFPROBE_PATH = require('ffprobe-static').path;

function isAudioFile(file) {
  return AUDIO_EXTENSIONS.includes(path.extname(file).toLowerCase());
}

module.exports = {
  AUDIO_EXTENSIONS,
  DEFAULT_OPTIONS,
  DEFAULT_METADATA,
  DEFAULT_AUDIO_CODEC,
  VALID_BITRATES,
  WINDOWS_INVALID_CHARS,
  CLEAN_FILENAME_REGEX,
  DEFAULT_OUTPUT_EXTENSION,
  IS_WINDOWS,
  FFMPEG_PATH,
  FFPROBE_PATH,
  isAudioFile,
};
