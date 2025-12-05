import { execSync } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import yargs from 'yargs/yargs';
import { hideBin } from 'yargs/helpers';

// Helper to get __dirname in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = process.cwd();

// Read logLevel from CLI arguments
const argv = yargs(hideBin(process.argv)).option('loglevel', {
  alias: 'l',
  type: 'string',
  description: 'Set the log level (info, verbose, debug)',
  default: 'info'
}).argv;

const logLevel = argv.loglevel;

const log = {
  info: (message) => {
    if (['info', 'verbose', 'debug'].includes(logLevel)) {
      console.log(`INFO: ${message}`);
    }
  },
  verbose: (message) => {
    if (['verbose', 'debug'].includes(logLevel)) {
      console.log(`VERBOSE: ${message}`);
    }
  },
  debug: (message) => {
    if (logLevel === 'debug') {
      console.log(`DEBUG: ${message}`);
    }
  }
};

console.log('🔍 Checking for minor/patch upgrades in Yarn workspaces...');

// Get workspace info
const getWorkspacesInfo = () => {
  const rawOutput = execSync('yarn workspaces info', { encoding: 'utf8' });
  const jsonStart = rawOutput.indexOf('{');
  const jsonEnd = rawOutput.lastIndexOf('}');
  return JSON.parse(rawOutput.substring(jsonStart, jsonEnd + 1));
};

function getLatestVersion(packageName, currentVersion) {
  const cleanedCurrentVersion = currentVersion.replace(/^[~^]/, '');
  const [majorVersion, minorVerion, patchVersion] = cleanedCurrentVersion.split('.').map(Number);

  try {
    const output = execSync(`yarn info ${packageName} versions --json`, { encoding: 'utf-8' });
    const versions = JSON.parse(output).data;
    const filteredVersions = versions.filter((v) => v.startsWith(`${majorVersion}.`) && !/[-.](dev|alpha|beta|esm|next)/.test(v));
    const latestVersion = filteredVersions.pop();
    return {
      latestVersionFound: cleanedCurrentVersion === latestVersion,
      latestVersion
    };
  } catch (error) {
    console.error(`Error fetching version for ${packageName}:`, error.message);
    return {
      latestVersionFound: false,
      latestVersion: null
    };
  }
}

function bumpPackageVersion(packageJson, type) {
  const versionParts = packageJson.version.split('.').map(Number);
  versionParts[type] += 1; // Increment patch version
  packageJson.version = versionParts.join('.');
}

try {
  // Get list of workspaces
  const workspaces = getWorkspacesInfo();
  const workspacesPackageJsonData = {};

  for (const workspaceName in workspaces) {
    const workspace = workspaces[workspaceName];
    const packageJsonPath = path.join(__dirname, workspace.location, 'package.json');

    try {
      const packageJsonData = await fs.readFile(packageJsonPath, 'utf-8');
      const packageJson = JSON.parse(packageJsonData);
      workspacesPackageJsonData[workspaceName] = { updated: false, packageJson, packageJsonPath };

      log.info(`📦 Processing ${workspaceName}...`);

      // Check for outdated dependencies
      let outdatedPackages = [];

      // process dependencies and devDependencies separately and check for outdated packages
      for (const type of ['dependencies', 'devDependencies', 'peerDependencies']) {
        const dependencies = packageJson[type] || {};
        for (const [name, current] of Object.entries(dependencies)) {
          const { latestVersionFound, latestVersion } = getLatestVersion(name, current);
          log.debug(`Checking ${name}: current=${current}, latest=${latestVersion}`);
          if (!latestVersionFound && latestVersion) {
            outdatedPackages.push([name, current]);
            dependencies[name] = `^${latestVersion}`;
            log.verbose(`Outdated package found: ${name} (current: ${current}, latest: ${latestVersion})`);
          }
        }
      }

      if (outdatedPackages.length > 0) {
        log.info(`⬆️  Upgrading ${outdatedPackages.map(([name]) => name).join(', ')}...`);
        bumpPackageVersion(packageJson, 2); // Bump patch version
        workspacesPackageJsonData[workspaceName].updated = true;
        // Save updated package.json
        //await fs.writeFile(packageJsonPath, JSON.stringify(packageJson, null, 2) + '\n');
        log.info(`📌 Updated version to ${packageJson.version} in package.json`);
      } else {
        log.info('✅ No minor/patch upgrades available.');
      }
    } catch (error) {
      console.warn(`⚠️  Skipping ${workspaceName}: ${error.message}`);
    }
  }

  // Save the package.json files from workspacesPackageJsonData
  for (const workspaceName in workspacesPackageJsonData) {
    // Add logic to check and update workspace package internal dependencies
    const { updated, packageJson, packageJsonPath } = workspacesPackageJsonData[workspaceName];
    let isUpdated = updated;
    log.verbose(`📦 Updating ${workspaceName} version to ${packageJson.version}`);

    // Check and update internal workspace dependencies
    for (const type of ['dependencies', 'devDependencies', 'peerDependencies']) {
      const dependencies = packageJson[type] || {};
      for (const [name, current] of Object.entries(dependencies)) {
        if (workspaces[name]) {
          const internalWorkspaceVersion = workspacesPackageJsonData[name].packageJson.version;
            if (current.replace(/^[~^]/, '') !== internalWorkspaceVersion) {
            dependencies[name] = `^${internalWorkspaceVersion}`;
            if(type === 'dependencies') {
              isUpdated = true;
            }            
            log.verbose(`Updated internal workspace dependency: ${name} (current: ${current}, latest: ${internalWorkspaceVersion})`);
          }
        }
      }
    }

    if (!updated && isUpdated) {
      bumpPackageVersion(packageJson, 2); // Bump patch version
      log.verbose(`⬆️  Upgrading internal workspace dependencies in ${workspaceName}...`);
    }

    if (isUpdated) {
      await fs.writeFile(packageJsonPath, JSON.stringify(packageJson, null, 2) + '\n');
      log.info(`📌 Updated version to ${packageJson.version} in ${packageJsonPath}`);
    }
  }

  // Final install to sync dependencies
  log.info('📦 Running yarn install to sync dependencies...');
  // execSync('yarn install', { stdio: 'inherit' });

  log.info('🚀 Upgrade complete!');
} catch (error) {
  console.error('❌ An error occurred:', error);
}
