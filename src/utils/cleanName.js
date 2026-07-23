const { CLEAN_FILENAME_REGEX, WINDOWS_INVALID_CHARS } = require('../constants');

/**
 * Chuẩn hóa khoảng trắng
 */
function normalizeSpaces(text) {
  return text.replace(/\s+/g, ' ').trim();
}

/**
 * Xóa ký tự không hợp lệ của Windows
 */
function removeWindowsInvalidChars(text) {
  return text.replace(WINDOWS_INVALID_CHARS, '');
}

/**
 * Xóa emoji và ký tự lạ
 */
function removeUnsupportedChars(text) {
  return text.replace(CLEAN_FILENAME_REGEX, '');
}

/**
 * Xóa dấu chấm ở cuối (Windows không cho phép)
 */
function removeTrailingDots(text) {
  return text.replace(/[. ]+$/g, '');
}

/**
 * Đổi nhiều dấu gạch thành một
 */
function normalizeHyphen(text) {
  return text.replace(/-{2,}/g, '-').replace(/\s*-\s*/g, ' - ');
}

/**
 * Chuẩn hóa dấu _
 */
function normalizeUnderline(text) {
  return text.replace(/_{2,}/g, '_');
}

/**
 * Chuẩn hóa toàn bộ tên file
 */
function cleanFileName(name) {
  let result = name;

  result = removeUnsupportedChars(result);

  result = removeWindowsInvalidChars(result);

  result = normalizeSpaces(result);

  result = normalizeHyphen(result);

  result = normalizeUnderline(result);

  result = removeTrailingDots(result);

  return result;
}

/**
 * So sánh sau khi clean
 */
function needRename(oldName) {
  return oldName !== cleanFileName(oldName);
}

module.exports = {
  cleanFileName,
  needRename,

  normalizeSpaces,
  removeWindowsInvalidChars,
  removeUnsupportedChars,
  normalizeHyphen,
  normalizeUnderline,
  removeTrailingDots,
};
