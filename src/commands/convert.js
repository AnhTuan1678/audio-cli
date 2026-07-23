const path = require('path');
const {
  resolveInput,
  ensureDir,
  buildOutputPath,
  exists,
  remove,
  baseName,
} = require('../utils/file');
const { cleanFileName } = require('../utils/cleanName');
const { convert } = require('../utils/ffmpeg');
const Logger = require('../utils/logger');
const { VALID_BITRATES } = require('../constants');

function validateOptions(options) {
  const speed = Number(options.speed);
  if (!Number.isFinite(speed) || speed <= 0)
    throw new Error('--speed phải là số lớn hơn 0.');
  if (!VALID_BITRATES.includes(options.bitrate))
    throw new Error(`--bitrate phải là một trong: ${VALID_BITRATES.join(', ')}.`);
  if (!/^[a-zA-Z0-9]+$/.test(options.ext))
    throw new Error('--ext chỉ được chứa chữ cái và số.');
  return speed;
}

module.exports = async function convertCommand(input, options) {
  const logger = new Logger(options.verbose);
  try {
    const speed = validateOptions(options);
    const files = await resolveInput(input, options.recursive);
    if (!files.length) return logger.warn('Không tìm thấy file audio.');

    const outputDir = path.resolve(options.output || path.dirname(files[0]));
    if (!options.dryRun) ensureDir(outputDir);
    logger.createProgress(files.length, path.basename(files[0]));

    for (const source of files) {
      logger.setProcessingFile(path.basename(source));
      const name = options.cleanName
        ? cleanFileName(baseName(source))
        : baseName(source);
      if (!name) {
        logger.failedFile(
          path.basename(source),
          'Tên file trống sau khi làm sạch.'
        );
        logger.updateProgress(path.basename(source));
        continue;
      }
      const output = buildOutputPath(
        path.join(path.dirname(source), name),
        outputDir,
        options.ext
      );
      const sameFile = path.resolve(source) === path.resolve(output);
      const tempOutput = sameFile
        ? path.join(
            path.dirname(output),
            `.${path.basename(output)}.audio-cli.tmp`
          )
        : output;

      try {
        if (exists(output) && !sameFile && !options.force) {
          logger.skippedFile(`${path.basename(source)} (output exists)`);
        } else if (options.dryRun) {
          logger.info(`${path.basename(source)} -> ${output}`);
          logger.successCount++;
        } else {
          await convert({
            input: source,
            output: tempOutput,
            album: options.album,
            bitrate: options.bitrate,
            speed,
            title: name,
          });
          if (sameFile && exists(output)) remove(output);
          if (sameFile) require('fs').renameSync(tempOutput, output);
          if (!options.keep && !sameFile && exists(source)) remove(source);
          logger.successFile(path.basename(source));
        }
      } catch (error) {
        if (exists(tempOutput) && tempOutput !== output) remove(tempOutput);
        logger.failedFile(
          path.basename(source),
          error.shortMessage || error.message
        );
      }
      logger.updateProgress(path.basename(source));
    }
  } catch (error) {
    logger.error(error.message);
    process.exitCode = 1;
  } finally {
    logger.stopProgress();
    logger.summary();
  }
};
