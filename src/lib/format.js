const fs = require('node:fs');
const path = require('node:path');
const { styleText } = require('node:util');

const stringBuilder = (text) => ({
  withPadding: (length) => stringBuilder(text.padEnd(length, ' ')),
  get: () => text
});

const success = (text, label = 'PASS') => {
  const badge = styleText(['white', 'bgGreen', 'bold'], ` ${label} `);
  console.log(`${text}${badge}`);
};

const failure = (text, label = 'FAIL') => {
  const badge = styleText(['white', 'bgRed', 'bold'], ` ${label} `);
  console.log(`${text}${badge}`);
};

const warning = (text, label = 'WARN') => {
  const badge = styleText(['black', 'bgYellow', 'bold'], ` ${label} `);
  console.log(`${text}${badge}`);
};

const printStatuses = (statuses) => {
  statuses.forEach((status) => {
    console.log(`\n${styleText('yellow', status.context)}`);
    console.log(status.description);
    console.log(status.target_url);
  });
};

const createErrorLog = (output) => {
  const now = new Date();
  const filepath = path.join(process.cwd(), 'npcheck-errors.log');
  const log = `----\n${now}\n----\n${output.trim()}\n`;
  fs.appendFileSync(filepath, log);
};

module.exports = {
  stringBuilder,
  printStatuses,
  createErrorLog,
  success,
  failure,
  warning
};
