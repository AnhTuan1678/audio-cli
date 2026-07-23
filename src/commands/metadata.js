const path = require('path');
const fs = require('fs');
const { resolveInput, exists, remove, baseName } = require('../utils/file');
const { updateMetadata } = require('../utils/ffmpeg');
const Logger = require('../utils/logger');

module.exports = async function metadataCommand(input, options) {
  const logger = new Logger();
  try {
    if (!options.album && !options.artist && !options.titleFromFilename) {
      throw new Error('Hãy dùng --album, --artist hoặc --title-from-filename.');
    }
    const files = await resolveInput(input, options.recursive);
    if (!files.length) return logger.warn('Không tìm thấy file audio.');
    for (const source of files) {
      const temp = path.join(
        path.dirname(source),
        `.${path.basename(source)}.audio-cli.tmp${path.extname(source)}`
      );
      try {
        await updateMetadata({
          input: source,
          output: temp,
          album: options.album,
          artist: options.artist,
          title: options.titleFromFilename ? baseName(source) : '',
        });
        if (exists(source)) remove(source);
        fs.renameSync(temp, source);
        logger.successFile(path.basename(source));
      } catch (error) {
        if (exists(temp)) remove(temp);
        logger.failedFile(
          path.basename(source),
          error.shortMessage || error.message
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
