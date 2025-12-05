import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PACKAGES_DIR = path.join(__dirname, '..', 'packages');

// Parse command line arguments
const args = process.argv.slice(2);
const incrementType = args.find(arg => ['major', 'minor', 'patch'].includes(arg)) || 'patch';
const isRelease = args.includes('--release') || args.includes('--release=true');

console.log(`🔧 Version increment type: ${incrementType}`);
if (isRelease) {
  console.log(`🚀 Release mode: Force updating all packages regardless of changes`);
}

/**
 * Get list of changed files in current branch compared to master
 */
const getChangedFiles = () => {
  try {
    const output = execSync('git diff --name-only origin/master...HEAD', { encoding: 'utf8' });
    return output.trim().split('\n').filter(file => file);
  } catch (error) {
    console.error('Error getting changed files:', error.message);
    return [];
  }
};

/**
 * Get all package directories
 */
const getPackageDirectories = () => {
  if (!fs.existsSync(PACKAGES_DIR)) {
    console.error('Packages directory not found');
    return [];
  }
  
  return fs.readdirSync(PACKAGES_DIR)
    .filter(dir => {
      const packageJsonPath = path.join(PACKAGES_DIR, dir, 'package.json');
      return fs.existsSync(packageJsonPath);
    });
};

/**
 * Read package.json file
 */
const readPackageJson = (packagePath) => {
  const packageJsonPath = path.join(packagePath, 'package.json');
  if (!fs.existsSync(packageJsonPath)) {
    return null;
  }
  
  try {
    return JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
  } catch (error) {
    console.error(`Error reading ${packageJsonPath}:`, error.message);
    return null;
  }
};

/**
 * Write package.json file
 */
const writePackageJson = (packagePath, packageData) => {
  const packageJsonPath = path.join(packagePath, 'package.json');
  try {
    fs.writeFileSync(packageJsonPath, JSON.stringify(packageData, null, 2) + '\n');
    return true;
  } catch (error) {
    console.error(`Error writing ${packageJsonPath}:`, error.message);
    return false;
  }
};

/**
 * Increment version number based on type (major, minor, or patch)
 */
const incrementVersion = (version, type = incrementType) => {
  const parts = version.split('.');
  if (parts.length !== 3) {
    throw new Error(`Invalid version format: ${version}`);
  }
  
  let [major, minor, patch] = parts.map(Number);
  
  switch (type) {
    case 'major':
      major += 1;
      minor = 0;
      patch = 0;
      break;
    case 'minor':
      minor += 1;
      patch = 0;
      break;
    case 'patch':
    default:
      patch += 1;
      break;
  }
  
  return `${major}.${minor}.${patch}`;
};

/**
 * Check if package has changes
 */
const hasPackageChanged = (packageName, changedFiles) => {
  const packagePrefix = `packages/${packageName}/`;
  return changedFiles.some(file => file.startsWith(packagePrefix));
};

/**
 * Get packages that depend on a given package
 */
const getDependentPackages = (targetPackageName, allPackages) => {
  const dependents = [];
  
  for (const [packageName, packageData] of allPackages.entries()) {
    if (packageName === targetPackageName) continue;
    
    const dependencies = {
      ...packageData.dependencies,
      ...packageData.devDependencies,
      ...packageData.peerDependencies
    };
    
    if (dependencies[targetPackageName]) {
      dependents.push(packageName);
    }
  }
  
  return dependents;
};

/**
 * Get the last commit that modified a package.json file
 */
const getLastPackageJsonCommit = (packagePath) => {
  try {
    const packageJsonPath = path.join(packagePath, 'package.json');
    const relativePath = path.relative(process.cwd(), packageJsonPath).replace(/\\/g, '/');
    const output = execSync(`git log -1 --format="%H" -- "${relativePath}"`, { encoding: 'utf8' });
    return output.trim();
  } catch (error) {
    return null;
  }
};

/**
 * Get package.json content from a specific commit
 */
const getPackageJsonFromCommit = (packagePath, commitHash) => {
  if (!commitHash) return null;
  
  try {
    const packageJsonPath = path.join(packagePath, 'package.json');
    const relativePath = path.relative(process.cwd(), packageJsonPath).replace(/\\/g, '/');
    const output = execSync(`git show ${commitHash}:"${relativePath}"`, { encoding: 'utf8' });
    return JSON.parse(output);
  } catch (error) {
    return null;
  }
};

/**
 * Check if package version was already updated in recent commits
 */
const wasVersionRecentlyUpdated = (packagePath, currentVersion) => {
  try {
    const packageJsonPath = path.join(packagePath, 'package.json');
    const relativePath = path.relative(process.cwd(), packageJsonPath).replace(/\\/g, '/');
    
    const commitsOutput = execSync(
      `git log --format="%H" origin/master..HEAD -- "${relativePath}"`,
      { encoding: 'utf8' }
    );
    
    const commits = commitsOutput.trim().split('\n').filter(commit => commit);
    
    if (commits.length === 0) {
      return false;
    }
    
    for (const commit of commits) {
      const packageDataFromCommit = getPackageJsonFromCommit(packagePath, commit);
      if (packageDataFromCommit && packageDataFromCommit.version !== currentVersion) {
        try {
          const parentCommit = execSync(`git rev-parse ${commit}^`, { encoding: 'utf8' }).trim();
          const parentPackageData = getPackageJsonFromCommit(packagePath, parentCommit);
          
          if (parentPackageData && parentPackageData.version !== packageDataFromCommit.version) {
            console.log(`📋 Version already updated in commit ${commit.substring(0, 7)}: ${parentPackageData.version} → ${packageDataFromCommit.version}`);
            return true;
          }
        } catch (error) {
          // Could be the first commit, continue checking
        }
      }
    }
    
    return false;
  } catch (error) {
    console.warn(`Warning: Could not check version history for ${packagePath}:`, error.message);
    return false;
  }
};

/**
 * Check if package version was manually updated compared to master
 */
const wasVersionManuallyUpdated = (packagePath, currentVersion, packageName) => {
  try {
    const masterPackageData = getPackageJsonFromCommit(packagePath, 'origin/master');
    
    if (masterPackageData) {
      console.log(`📊 ${packageName} - Master: ${masterPackageData.version}, Current: ${currentVersion}`);
      
      if (masterPackageData.version !== currentVersion) {
        // Check if current version is higher than master version
        const masterParts = masterPackageData.version.split('.').map(Number);
        const currentParts = currentVersion.split('.').map(Number);
        
        for (let i = 0; i < 3; i++) {
          if (currentParts[i] > masterParts[i]) {
            console.log(`✅ ${packageName} - Version manually updated from master`);
            return true;
          } else if (currentParts[i] < masterParts[i]) {
            break;
          }
        }
      }
    }
    
    return false;
  } catch (error) {
    console.warn(`Warning: Could not compare with master version for ${packageName}:`, error.message);
    return false;
  }
};

/**
 * Check if there are actual code changes (excluding package.json version updates)
 */
const hasNonVersionChanges = (packageName, changedFiles) => {
  const packagePrefix = `packages/${packageName}/`;
  const relevantChanges = changedFiles.filter(file => {
    if (!file.startsWith(packagePrefix)) return false;
    
    if (file === `${packagePrefix}package.json`) {
      try {
        const packagePath = path.join(PACKAGES_DIR, packageName);
        const currentPackageData = readPackageJson(packagePath);
        const masterPackageData = getPackageJsonFromCommit(packagePath, 'origin/master');
        
        if (currentPackageData && masterPackageData) {
          const currentWithoutVersion = { ...currentPackageData };
          const masterWithoutVersion = { ...masterPackageData };
          delete currentWithoutVersion.version;
          delete masterWithoutVersion.version;
          
          if (JSON.stringify(currentWithoutVersion) === JSON.stringify(masterWithoutVersion)) {
            return false;
          }
        }
      } catch (error) {
        // If we can't determine, assume it's a real change
      }
    }
    
    return true;
  });
  
  return relevantChanges.length > 0;
};

/**
 * Group changed files by package
 */
const groupFilesByPackage = (changedFiles) => {
  const packageFiles = new Map();
  const otherFiles = [];
  
  for (const file of changedFiles) {
    if (file.startsWith('packages/')) {
      const pathParts = file.split('/');
      if (pathParts.length >= 2) {
        const packageName = pathParts[1];
        if (!packageFiles.has(packageName)) {
          packageFiles.set(packageName, []);
        }
        packageFiles.get(packageName).push(file);
      }
    } else {
      otherFiles.push(file);
    }
  }
  
  return { packageFiles, otherFiles };
};

/**
 * Display changed files grouped by package
 */
const displayChangedFiles = (changedFiles) => {
  const { packageFiles, otherFiles } = groupFilesByPackage(changedFiles);
  
  console.log('\n📋 Changed files by package:');
  console.log('═'.repeat(50));
  
  for (const [packageName, files] of packageFiles.entries()) {
    console.log(`\n📦 ${packageName}:`);
    files.forEach(file => {
      const relativePath = file.replace(`packages/${packageName}/`, '  ├─ ');
      console.log(`${relativePath}`);
    });
  }
  
  if (otherFiles.length > 0) {
    console.log('\n🔧 Other files:');
    otherFiles.forEach(file => {
      console.log(`  ├─ ${file}`);
    });
  }
  
  console.log('═'.repeat(50));
};

/**
 * Get all @b2bi packages and their current versions
 */
const getB2biPackages = (allPackages) => {
  const b2biPackages = new Map();
  
  for (const [packageName, packageData] of allPackages.entries()) {
    if (packageName.startsWith('@b2bi/')) {
      b2biPackages.set(packageName, packageData.version);
    }
  }
  
  return b2biPackages;
};

/**
 * Find all packages that depend on any @b2bi package (including nested dependencies)
 */
const findAllB2biDependents = (allPackages, b2biPackages) => {
  const dependentsMap = new Map();
  
  for (const [packageName, packageData] of allPackages.entries()) {
    const dependencies = {
      ...packageData.dependencies,
      ...packageData.devDependencies,
      ...packageData.peerDependencies
    };
    
    const b2biDeps = [];
    for (const depName of Object.keys(dependencies)) {
      if (b2biPackages.has(depName)) {
        b2biDeps.push(depName);
      }
    }
    
    if (b2biDeps.length > 0) {
      dependentsMap.set(packageName, b2biDeps);
    }
  }
  
  return dependentsMap;
};

/**
 * Check if any @b2bi package was manually updated
 */
const checkManuallyUpdatedB2biPackages = (allPackages) => {
  const manuallyUpdatedPackages = new Map();
  
  for (const [packageName, packageData] of allPackages.entries()) {
    if (packageName.startsWith('@b2bi/')) {
      if (wasVersionManuallyUpdated(packageData._path, packageData.version, packageName)) {
        manuallyUpdatedPackages.set(packageName, packageData.version);
        console.log(`📝 Manually updated @b2bi package detected: ${packageName} → ${packageData.version}`);
      }
    }
  }
  
  return manuallyUpdatedPackages;
};

/**
 * Update dependencies to use the latest versions of @b2bi packages
 */
const updateB2biDependencies = (packageData, b2biVersions) => {
  let hasUpdates = false;
  
  ['dependencies', 'devDependencies', 'peerDependencies'].forEach(depType => {
    if (packageData[depType]) {
      for (const [depName, currentVersion] of Object.entries(packageData[depType])) {
        if (b2biVersions.has(depName)) {
          const latestVersion = b2biVersions.get(depName);
          const newVersionRef = `^${latestVersion}`;
          
          if (currentVersion !== newVersionRef) {
            packageData[depType][depName] = newVersionRef;
            console.log(`  📎 Updated ${depType}.${depName}: ${currentVersion} → ${newVersionRef}`);
            hasUpdates = true;
          }
        }
      }
    }
  });
  
  return hasUpdates;
};

/**
 * Main function to update package versions
 */
const updatePackageVersions = () => {
  console.log('🔍 Checking for changed packages...');
  
  const changedFiles = getChangedFiles();
  if (changedFiles.length === 0 && !isRelease) {
    console.log('✅ No changes detected');
    return;
  }
  
  if (isRelease) {
    console.log('🚀 Release mode: Processing all packages for version update');
  } else {
    console.log(`📁 Found ${changedFiles.length} changed files`);
    displayChangedFiles(changedFiles);
  }
  
  const packageDirs = getPackageDirectories();
  const allPackages = new Map();
  const changedPackages = new Set();
  
  console.log('\n🔍 Analyzing packages for version updates...');
  
  // Load all package.json files
  for (const dir of packageDirs) {
    const packagePath = path.join(PACKAGES_DIR, dir);
    const packageData = readPackageJson(packagePath);
    
    if (packageData?.name) {
      allPackages.set(packageData.name, {
        ...packageData,
        _path: packagePath,
        _dirName: dir
      });
      
      if (isRelease) {
        // In release mode, add all packages for update
        changedPackages.add(packageData.name);
        console.log(`🚀 Release package: ${packageData.name}`);
      } else if (hasNonVersionChanges(dir, changedFiles)) {
        // Check if version was manually updated first
        if (wasVersionManuallyUpdated(packagePath, packageData.version, packageData.name)) {
          console.log(`⏭️  Skipping ${packageData.name} - version already updated manually`);
        } else if (wasVersionRecentlyUpdated(packagePath, packageData.version)) {
          console.log(`⏭️  Skipping ${packageData.name} - version already updated in recent commits`);
        } else {
          changedPackages.add(packageData.name);
          console.log(`📦 Changed package detected: ${packageData.name}`);
        }
      }
    }
  }
  
  // Check for manually updated @b2bi packages (even without file changes)
  const manuallyUpdatedB2bi = isRelease ? new Map() : checkManuallyUpdatedB2biPackages(allPackages);
  
  // Add manually updated @b2bi packages to the update list
  if (!isRelease) {
    for (const packageName of manuallyUpdatedB2bi.keys()) {
      changedPackages.add(packageName);
    }
  }
  
  if (changedPackages.size === 0) {
    console.log('✅ No package changes detected or all versions already updated');
    return;
  }
  
  const updatedVersions = new Map();
  const packagesToUpdate = new Set();
  
  // Update versions for changed packages
  for (const packageName of changedPackages) {
    const packageData = allPackages.get(packageName);
    
    // In release mode, always increment version. Otherwise check if manually updated
    if (isRelease) {
      const newVersion = incrementVersion(packageData.version, incrementType);
      updatedVersions.set(packageName, newVersion);
      console.log(`🚀 ${packageName}: ${packageData.version} → ${newVersion} (${incrementType} - release)`);
    } else if (manuallyUpdatedB2bi.has(packageName)) {
      updatedVersions.set(packageName, packageData.version);
      console.log(`📝 ${packageName}: Using manually updated version ${packageData.version}`);
    } else {
      const newVersion = incrementVersion(packageData.version, incrementType);
      updatedVersions.set(packageName, newVersion);
      console.log(`🔄 ${packageName}: ${packageData.version} → ${newVersion} (${incrementType})`);
    }
    
    packagesToUpdate.add(packageName);
  }
  
  // Get all @b2bi packages and their versions (including manually updated ones)
  const b2biPackages = getB2biPackages(allPackages);
  
  // Update b2biPackages with the new versions
  for (const [packageName, newVersion] of updatedVersions.entries()) {
    if (packageName.startsWith('@b2bi/')) {
      b2biPackages.set(packageName, newVersion);
    }
  }
  
  // Find all packages that depend on @b2bi packages
  const b2biDependentsMap = findAllB2biDependents(allPackages, b2biPackages);
  
  console.log('\n🔗 Checking @b2bi dependencies...');
  
  // Update all packages that depend on changed @b2bi packages
  for (const [dependentName, b2biDeps] of b2biDependentsMap.entries()) {
    const hasChangedB2biDeps = b2biDeps.some(dep => updatedVersions.has(dep));
    
    if (hasChangedB2biDeps || isRelease) {
      const dependentPackageData = allPackages.get(dependentName);
      
      if (isRelease) {
        // In release mode, update all dependents
        if (!updatedVersions.has(dependentName)) {
          const newVersion = incrementVersion(dependentPackageData.version, incrementType);
          updatedVersions.set(dependentName, newVersion);
          console.log(`🚀 ${dependentName}: ${dependentPackageData.version} → ${newVersion} (${incrementType} - release)`);
        }
      } else {
        // Check if the dependent package version was already updated manually or in recent commits
        const manuallyUpdated = wasVersionManuallyUpdated(dependentPackageData._path, dependentPackageData.version, dependentName);
        const recentlyUpdated = wasVersionRecentlyUpdated(dependentPackageData._path, dependentPackageData.version);
        
        if (!manuallyUpdated && !recentlyUpdated && !updatedVersions.has(dependentName)) {
          const newVersion = incrementVersion(dependentPackageData.version, incrementType);
          updatedVersions.set(dependentName, newVersion);
          console.log(`🔄 ${dependentName}: ${dependentPackageData.version} → ${newVersion} (@b2bi dependency update - ${incrementType})`);
        } else if (manuallyUpdated) {
          console.log(`⏭️  Skipping ${dependentName} version update - already updated manually`);
        } else if (recentlyUpdated) {
          console.log(`⏭️  Skipping ${dependentName} version update - already updated in recent commits`);
        }
      }
      
      packagesToUpdate.add(dependentName);
      console.log(`🔗 ${dependentName} depends on @b2bi packages: ${b2biDeps.join(', ')}`);
    }
  }
  
  // Find dependent packages that need version updates (original logic for non-@b2bi packages)
  if (!isRelease) {
    for (const changedPackage of changedPackages) {
      if (!changedPackage.startsWith('@b2bi/')) {
        const dependents = getDependentPackages(changedPackage, allPackages);
        for (const dependent of dependents) {
          const dependentPackageData = allPackages.get(dependent);
          
          // Check if the dependent package version was already updated manually or in recent commits
          const manuallyUpdated = wasVersionManuallyUpdated(dependentPackageData._path, dependentPackageData.version, dependent);
          const recentlyUpdated = wasVersionRecentlyUpdated(dependentPackageData._path, dependentPackageData.version);
          
          if (!manuallyUpdated && !recentlyUpdated) {
            // Add to packages that need version updates
            if (!updatedVersions.has(dependent)) {
              const newVersion = incrementVersion(dependentPackageData.version, incrementType);
              updatedVersions.set(dependent, newVersion);
              console.log(`🔄 ${dependent}: ${dependentPackageData.version} → ${newVersion} (dependency update - ${incrementType})`);
            }
          } else {
            if (manuallyUpdated) {
              console.log(`⏭️  Skipping ${dependent} version update - already updated manually`);
            } else {
              console.log(`⏭️  Skipping ${dependent} version update - already updated in recent commits`);
            }
          }
          
          packagesToUpdate.add(dependent);
          console.log(`🔗 ${dependent} depends on ${changedPackage} - will update dependencies`);
        }
      }
    }
  }
  
  // Apply updates
  let updateCount = 0;
  for (const packageName of packagesToUpdate) {
    const packageData = allPackages.get(packageName);
    let hasUpdates = false;
    
    // Update package version if it was changed or has dependency updates
    if (updatedVersions.has(packageName)) {
      packageData.version = updatedVersions.get(packageName);
      hasUpdates = true;
    }
    
    // Update @b2bi dependencies to latest versions
    if (updateB2biDependencies(packageData, b2biPackages)) {
      hasUpdates = true;
    }
    
    // Update other dependencies
    for (const [changedPkg, newVersion] of updatedVersions) {
      if (!changedPkg.startsWith('@b2bi/')) {
        ['dependencies', 'devDependencies', 'peerDependencies'].forEach(depType => {
          if (packageData[depType]?.[changedPkg]) {
            const oldVersion = packageData[depType][changedPkg];
            packageData[depType][changedPkg] = `^${newVersion}`;
            console.log(`  📎 Updated ${depType}.${changedPkg}: ${oldVersion} → ^${newVersion}`);
            hasUpdates = true;
          }
        });
      }
    }
    
    // Write updated package.json
    if (hasUpdates) {
      // Remove temporary properties before writing
      const cleanPackageData = { ...packageData };
      delete cleanPackageData._path;
      delete cleanPackageData._dirName;
      
      if (writePackageJson(packageData._path, cleanPackageData)) {
        updateCount++;
        console.log(`✅ Updated ${packageName}`);
      } else {
        console.error(`❌ Failed to update ${packageName}`);
      }
    }
  }
  
  console.log(`\n🎉 Successfully updated ${updateCount} packages with ${incrementType} version increment${isRelease ? ' (release mode)' : ''}`);
  
  if (!isRelease && manuallyUpdatedB2bi.size > 0) {
    console.log(`\n📝 Processed ${manuallyUpdatedB2bi.size} manually updated @b2bi packages:`);
    for (const [packageName, version] of manuallyUpdatedB2bi.entries()) {
      console.log(`  - ${packageName}@${version}`);
    }
  }
};

// Run the script
//if (import.meta.url === `file://${__filename}`) {
  try {
    updatePackageVersions();
  } catch (error) {
    console.error('❌ Script failed:', error.message);
    console.log('\n📖 Usage examples:');
    console.log('  node update-packages-versions.js patch              # 1.2.3 → 1.2.4 (default)');
    console.log('  node update-packages-versions.js minor              # 1.2.3 → 1.3.0');
    console.log('  node update-packages-versions.js major              # 1.2.3 → 2.0.0');
    console.log('  node update-packages-versions.js patch --release    # Force update all packages');
    console.log('  node update-packages-versions.js major --release    # Force major version bump for all packages');
    process.exit(1);
  }
//}

export { updatePackageVersions };
