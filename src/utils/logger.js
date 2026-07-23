const cliProgress = require('cli-progress');

function truncateText(text, maxLength) {
  if (maxLength <= 0) return '';
  if (text.length <= maxLength) return text;
  if (maxLength <= 3) return '.'.repeat(maxLength);
  return `${text.slice(0, maxLength - 3)}...`;
}

class Logger {
  constructor(verbose = false) {
    this.verbose = verbose;
    this.spinner = null;
    this.bar = null;
    this.total = 0;
    this.current = 0;
    this.successCount = 0;
    this.failedCount = 0;
    this.skippedCount = 0;
    this.progressStatus = '';
    this.progressFileWidth = 0;
  }

  start(text = 'Processing...') {
    this.spinner = { text };
    console.log(text);
  }

  stop() {
    if (this.spinner) this.spinner.stop();
  }

  succeed(text) {
    console.log(text);
  }

  fail(text) {
    console.error(text);
  }

  warn(text) {
    console.warn(text);
  }

  info(text) {
    console.log(text);
  }

  log(text = '') {
    console.log(text);
  }

  error(text) {
    console.error(text);
  }

  success(text) {
    console.log(text);
  }

  verboseLog(...args) {
    if (!this.verbose) return;
    console.log('[VERBOSE]', ...args);
  }

  createProgress(total, initialFile = '') {
    this.total = total;
    this.current = 0;
    const terminalWidth = process.stdout.columns || 100;
    const countWidth = String(total).length;
    const progressOverhead = 16 + countWidth * 2;
    const barSize = Math.max(10, Math.min(40, Math.floor(terminalWidth * 0.4)));
    this.progressFileWidth = Math.max(12, terminalWidth - barSize - progressOverhead);
    this.bar = new cliProgress.SingleBar(
      {
        format: ' {bar} | {percentage}% | {value}/{total} | {file}',

        hideCursor: true,
        barsize: barSize,
      },
      cliProgress.Presets.shades_classic
    );
    this.bar.start(total, 0, {
      file: this.formatProgressFile(initialFile, '… '),
    });
  }

  formatProgressFile(file, status = '') {
    return truncateText(
      `${status}${file}`,
      this.progressFileWidth
    );
  }

  setProcessingFile(file) {
    if (!this.bar) return;
    this.bar.update(this.current, {
      file: this.formatProgressFile(file, '… '),
    });
  }

  updateProgress(file = '') {
    if (!this.bar) return;
    this.current++;
    this.bar.update(this.current, {
      file: this.formatProgressFile(file, this.progressStatus),
    });
    this.progressStatus = '';
  }

  stopProgress() {
    if (this.bar) this.bar.stop();
  }

  successFile(file) {
    this.successCount++;
    if (this.bar) {
      this.progressStatus = '✔ ';
      return;
    }
    console.log('✔', file);
  }

  failedFile(file, err = '') {
    this.failedCount++;
    if (this.bar) this.progressStatus = '✖ ';
    else console.log('✖', file);
    if (err && this.verbose) console.log(err);
  }

  skippedFile(file) {
    this.skippedCount++;
    if (this.bar) {
      this.progressStatus = '⚠ ';
      return;
    }
    console.log('⚠', file);
  }

  summary() {
    console.log();
    console.log('========= TỔNG KẾT =========');
    console.log('Thành công :', this.successCount);
    console.log('Bỏ qua     :', this.skippedCount);
    console.log('Thất bại   :', this.failedCount);
    console.log(
      'Tổng       :',
      this.successCount + this.failedCount + this.skippedCount
    );
    console.log('============================');
    console.log();
  }
}

module.exports = Logger;
