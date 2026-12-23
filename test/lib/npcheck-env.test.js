/* eslint-env jest */

const { execSync } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');

const {
  createEnvDirectory,
  cleanEnvDirectory
} = require('../../src/lib/npcheck-env');

jest.mock('fs');
jest.mock('child_process');

afterEach(() => {
  jest.clearAllMocks();
});

it('should create an npcheck-env directory', () => {
  // mocking necessary modules
  fs.mkdirSync.mockImplementation(() => {});
  execSync.mockImplementation(() => {});

  const pkg = 'npcheck';
  const envPath = path.resolve(process.cwd(), 'npcheck-env');

  createEnvDirectory(pkg);

  expect(fs.mkdirSync).toHaveBeenCalled();
  expect(fs.mkdirSync).toHaveBeenCalledWith(envPath);
  expect(execSync).toHaveBeenCalled();
});

it('should clean the npcheck-env directory', () => {
  // mocking necessary modules
  fs.rmSync.mockImplementation(() => {});
  fs.existsSync.mockImplementation(() => true);

  const envPath = path.resolve(process.cwd(), 'npcheck-env');
  cleanEnvDirectory();

  expect(fs.existsSync).toHaveBeenCalled();
  expect(fs.existsSync).toHaveBeenCalledWith(envPath);
  expect(fs.rmSync).toHaveBeenCalled();
  expect(fs.rmSync).toHaveBeenCalledWith(envPath, {
    recursive: true,
    force: true
  });
});

it('should not call fs.rmSync if npcheck-env does not exists', () => {
  // mocking necessary modules
  fs.rmSync.mockImplementation(() => {});
  fs.existsSync.mockImplementation(() => false);

  const envPath = path.resolve(process.cwd(), 'npcheck-env');
  cleanEnvDirectory();

  expect(fs.existsSync).toHaveBeenCalled();
  expect(fs.existsSync).toHaveBeenCalledWith(envPath);
  expect(fs.rmSync).toHaveBeenCalledTimes(0);
});
