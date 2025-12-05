import { readdirSync, statSync, readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

function findPackageJsonFiles(dir) {
  const results = [];
  const list = readdirSync(dir);

  for (const file of list) {
    const fullPath = join(dir, file);
    const stat = statSync(fullPath);

    if (stat.isDirectory() && file !== 'node_modules') {
      results.push(...findPackageJsonFiles(fullPath));
    } else if (file === 'package.json') {
      results.push(fullPath);
    }
  }

  return results;
}

function transformPackageName(name) {
  if (name.startsWith('@')) {
    const [scope, pkg] = name.split('/');
    const transformedPkg = pkg.replace(/-/g, '--');
    return `${scope}/${transformedPkg}`;
  } else {
    return name.replace(/-/g, '--');
  }
}

function generateMarkdown(packages) {
  const lines = ['# Package Versions\n'];
  for (const { name, version } of packages) {
    const transformedName = transformPackageName(name);
    lines.push(`- ![Static Badge](https://img.shields.io/badge/${transformedName}-${version}-blue)`);
  }
  return lines.join('\n');
}

function main() {
  const rootDir = process.cwd();
  const packageJsonPaths = findPackageJsonFiles(rootDir);
  const packages = [];

  for (const filePath of packageJsonPaths) {
    try {
      const data = JSON.parse(readFileSync(filePath, 'utf8'));
      if (data.name && data.version) {
        packages.push({ name: data.name, version: data.version });
      }
    } catch (err) {
      console.error(`Error reading ${filePath}:`, err);
    }
  }

  const markdown = generateMarkdown(packages);
  writeFileSync('packages_versions.md', markdown);
  console.log('✅ Generated packages_versions.md with transformed names');
}

main();
