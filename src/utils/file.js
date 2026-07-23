const fs = require('fs');
const path = require('path');
const fg = require('fast-glob');

const { AUDIO_EXTENSIONS, DEFAULT_OUTPUT_EXTENSION } = require('../constants');

/**
 * Kiểm tra tồn tại
 */
function exists(target) {
  return fs.existsSync(target);
}

/**
 * Kiểm tra file
 */
function isFile(target) {
  try {
    return fs.statSync(target).isFile();
  } catch {
    return false;
  }
}

/**
 * Kiểm tra thư mục
 */
function isDirectory(target) {
  try {
    return fs.statSync(target).isDirectory();
  } catch {
    return false;
  }
}

/**
 * Đảm bảo thư mục tồn tại
 */
function ensureDir(dir) {
  if (!exists(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

/**
 * Extension audio?
 */
function isAudio(file) {
  return AUDIO_EXTENSIONS.includes(path.extname(file).toLowerCase());
}

/**
 * Đổi extension
 */
function replaceExtension(file, ext = DEFAULT_OUTPUT_EXTENSION) {
  return path.join(
    path.dirname(file),
    path.basename(file, path.extname(file)) + ext
  );
}

/**
 * Tạo output path
 */
function buildOutputPath(inputFile, outputDir, ext = DEFAULT_OUTPUT_EXTENSION) {
  const name = path.basename(inputFile, path.extname(inputFile));

  return path.join(outputDir, name + (ext.startsWith('.') ? ext : `.${ext}`));
}

/**
 * Danh sách file audio trong folder
 */
async function listAudioFiles(folder, recursive = false) {
  const pattern = recursive ? '**/*' : '*';

  const files = await fg(pattern, {
    cwd: folder,
    onlyFiles: true,
    absolute: true,
    ignore: ['**/node_modules/**', '**/.git/**'],
  });

  return files.filter(isAudio);
}

/**
 * Input là file hay folder
 */
async function resolveInput(input, recursive = false) {
  if (!exists(input)) {
    throw new Error('Đường dẫn đầu vào không tồn tại.');
  }

  if (isFile(input)) {
    if (!isAudio(input)) {
      throw new Error('Đầu vào không phải là file audio.');
    }

    return [path.resolve(input)];
  }

  if (isDirectory(input)) {
    return listAudioFiles(input, recursive);
  }

  throw new Error('Đầu vào không được hỗ trợ.');
}

/**
 * Xóa file
 */
function remove(file) {
  if (exists(file)) {
    fs.unlinkSync(file);
  }
}

/**
 * Đổi tên
 */
function rename(oldPath, newPath) {
  fs.renameSync(oldPath, newPath);
}

/**
 * Copy
 */
function copy(src, dest) {
  ensureDir(path.dirname(dest));

  fs.copyFileSync(src, dest);
}

/**
 * Move
 */
function move(src, dest) {
  ensureDir(path.dirname(dest));

  fs.renameSync(src, dest);
}

/**
 * Kích thước file
 */
function fileSize(file) {
  return fs.statSync(file).size;
}

/**
 * Đọc tên file
 */
function baseName(file) {
  return path.basename(file, path.extname(file));
}

/**
 * Extension
 */
function extension(file) {
  return path.extname(file).toLowerCase();
}

module.exports = {
  exists,
  isFile,
  isDirectory,
  ensureDir,
  isAudio,
  replaceExtension,
  buildOutputPath,
  listAudioFiles,
  resolveInput,
  remove,
  rename,
  copy,
  move,
  fileSize,
  baseName,
  extension,
};
