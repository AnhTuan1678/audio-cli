const path = require('path');
const {
  resolveInput,
  exists,
  rename,
  baseName,
  extension,
} = require('../utils/file');
const { cleanFileName } = require('../utils/cleanName');
const Logger = require('../utils/logger');

module.exports = async function renameCommand(input, options) {
  const logger = new Logger();
  try {
    const files = await resolveInput(input, options.recursive);
    if (!files.length) return logger.warn('Không tìm thấy file audio.');
    for (const source of files) {
      const cleaned = cleanFileName(baseName(source));
      const target = path.join(
        path.dirname(source),
        cleaned + extension(source)
      );
      if (!cleaned)
        logger.failedFile(
          path.basename(source),
          'Tên file trống sau khi làm sạch.'
        );
      else if (target === source)
        logger.skippedFile(`${path.basename(source)} (tên đã hợp lệ)`);
      else if (exists(target) && !options.force)
        logger.skippedFile(`${path.basename(source)} (file đích đã tồn tại)`);
      else {
        if (exists(target)) require('fs').unlinkSync(target);
        rename(source, target);
        logger.successFile(
          `${path.basename(source)} -> ${path.basename(target)}`
        );
      }
    }
  } catch (error) {
    logger.error(error.message);
    process.exitCode = 1;
  } finally {
    logger.summary();
  }
};
