# 🧶 B2Bi Shared components

Collection of packages designed to work together or as a separate depdendency. Build on top of Carbon Components, Playwright, Cucumber.

## Current versions

![Static Badge](https://img.shields.io/badge/@b2bi/shell-1.0.46-blue) ![Static Badge](https://img.shields.io/badge/@b2bi/components-1.0.19-blue) ![Static Badge](https://img.shields.io/badge/@b2bi/utils-1.0.6-blue) ![Static Badge](https://img.shields.io/badge/@b2bi/styles-1.0.9-blue) ![Static Badge](https://img.shields.io/badge/@b2bi/ui--lib-1.0.9-blue)

## 📁 All Packages

- Build lib (@b2bi/build)
- Login (@b2bi/login)
- Sample App (@b2bi/sample-app)
- Shell (@b2bi/shell)
- Shell Components (@b2bi/components)
- Shell BDD (@b2bi/shell-bdd)
- Styles (@b2bi/styles)
- UI lib (@b2bi/ui-lib)
- Unit test lib (@b2bi/unit-test-lib)
- Utils (@b2bi/utils)

## 📜 Script Commands

This project uses Yarn Workspaces and TurboRepo to manage and run tasks across multiple packages. Below is a list of available script commands and their descriptions:

### 🛠 Setup

```
yarn setup
```

Installs all dependencies across the workspace using Yarn.

### 🚀 Build

```
yarn build
```

Runs the build script in all packages using TurboRepo.

### 🧪 Development

```
yarn dev
```

Runs the dev script in all packages using TurboRepo.

### 🔍 Lint

```
yarn lint
```

Runs the lint script across all packages using TurboRepo.

### ✅ Test

```
yarn test
```

Runs tests only for the following packages:

- @b2bi/utils
- @b2bi/shell
- @b2bi/components

Includes the --passWithNoTests flag to avoid failing when no tests are found. If needed to add more packages for test, modify the command in package.json file.

### 📊 Generate Coverage Report

```
yarn generate-coverage-report
```

Merges individual Jest coverage reports from multiple packages into a single report using a custom script.

### 🎨 Format Code

```
yarn format
```

Formats all .ts, .tsx, and .md files using Prettier.

### 📦 Publish Packages

```
yarn publish
```

Runs a custom script to publish packages, likely to a registry like npm.

### 📁 Pack & Move

```
yarn pack-move
```

Runs the pack-move script across packages using TurboRepo with the --force flag.

yarn settings

`yarn config set cafile "path-to-cafle.crt"`

Example:

yarn config set cafile "C:\Users\pradeep.k\work\bitbucket\b2bi\certificates\ca1.crt"

Verify back the settings

yarn config list
