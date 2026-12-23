const fs = require('node:fs');
const path = require('node:path');
const { styleText } = require('node:util');
const clear = require('clear');

const deprecationPlugin = require('./plugins/deprecation');
const archivePlugin = require('./plugins/archive');
const citgmPlugin = require('./plugins/citgm');
const licensePlugin = require('./plugins/license');
const licenseTreePlugin = require('./plugins/licenseTree');
const testsPlugin = require('./plugins/tests');
const maintenancePlugin = require('./plugins/maintenance');
const supportPlugin = require('./plugins/support');
const typingsPlugin = require('./plugins/typings');
const auditPlugin = require('./plugins/audit');
const resolvedPlugin = require('./plugins/resolved');

const { getInfoFromNPM } = require('./lib/npm');
const { merge, createError } = require('./lib/result');
const { createErrorLog } = require('./lib/format');
const { createEnvDirectory, cleanEnvDirectory } = require('./lib/npcheck-env');

/* eslint-disable no-multi-spaces */
const asciiText = String.raw`  _   _ ____   ____ _               _       ____ _     ___
 | \ | |  _ \ / ___| |__   ___  ___| | __  / ___| |   |_ _|
 |  \| | |_) | |   | '_ \ / _ \/ __| |/ / | |   | |    | |
 | |\  |  __/| |___| | | |  __/ (__|   <  | |___| |___ | |
 |_| \_|_|    \____|_| |_|\___|\___|_|\_\  \____|_____|___|`;
/* eslint-enable no-multi-spaces */

module.exports = {
  run: async (options) => {
    clear();
    console.log(asciiText);

    let config;
    const configPath = path.resolve(process.cwd(), 'npcheck.json');

    try {
      const configRaw = fs.readFileSync(configPath, { encoding: 'utf-8' });
      config = JSON.parse(configRaw);
    } catch (err) {
      console.log(styleText(['red', 'bold'], `Couldn't load configuration file: ${err}`));
      process.exit(1);
    }

    let results = [];

    const plugins = [
      deprecationPlugin,
      archivePlugin,
      licensePlugin,
      licenseTreePlugin,
      testsPlugin,
      maintenancePlugin,
      supportPlugin,
      typingsPlugin,
      citgmPlugin,
      auditPlugin,
      resolvedPlugin
    ];

    for (const pkg of config.modules) {
      // just some info output
      const pkgNamePretty = styleText(['cyan', 'bold'], pkg.name);
      console.log(`\n${styleText('bold', 'Running checks on')} ${pkgNamePretty}`);

      const pkgInfo = getInfoFromNPM(pkg.name);

      // create the env directory for this package
      console.log(styleText('gray', '\nDownloading module dependencies...'));

      try {
        createEnvDirectory(pkg);
        console.log(
          styleText(
            'magenta',
            `\n${pkgInfo.name}@${pkgInfo.version} has been installed.`
          )
        );
      } catch (err) {
        // when a module can't be installed using NPM log the output to `npcheck-errors.log`
        console.log(styleText(['red', 'bold'], `\nFailed to install ${pkgInfo.name}...`));
        createErrorLog(err.message);

        // update the results array
        const logs = styleText('italic', 'npcheck-errors.log');
        results = merge(
          results,
          createError(
            `Module "${pkgInfo.name}" couldn't be installed. Check ${logs} for more information.`
          )
        );

        // clean-up env directory from the current package
        cleanEnvDirectory();

        // continue to the next module on the list
        continue;
      }

      for (const plugin of plugins) {
        const status = await plugin(pkgInfo, config, options);
        results = merge(results, status);
      }

      // clean-up env directory from the current package
      cleanEnvDirectory();
    }

    // check if the no-errors flag is set
    results = options.noErrors
      ? results.map(({ type, ...rest }) => ({ type: 'warning', ...rest }))
      : results;

    console.log(styleText(['white', 'bold'], '\nNPCheck Report'));

    results.forEach((log, index) => {
      if (log.type === 'error') {
        console.log(styleText('red', `(${index + 1}): ${log.reason} - ERROR`));
      } else {
        console.log(styleText('yellow', `(${index + 1}): ${log.reason}`));
      }
    });

    const errors = results.filter((log) => log.type === 'error');
    const warnings = results.filter((log) => log.type === 'warning');

    console.log(
      styleText(
        ['red', 'bold'],
        `\nproblems: ${results.length} (errors: ${errors.length} - warnings: ${warnings.length})\n`
      )
    );

    // If we have errors signal to the CI that something is wrong
    if (errors.length > 0) process.exit(1);
  }
};
