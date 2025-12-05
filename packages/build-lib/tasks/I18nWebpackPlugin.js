const fs = require('fs');
const path = require('path');

class I18nWebpackPlugin {
  constructor(options) {
    this.sourceDir = options.sourceDir || path.resolve(process.cwd(), 'public/locales');
    this.targetDir = options.targetDir || path.resolve(process.cwd(), 'build/dist/locales/app-side-nav');
    this.namespaces = options.namespaces || [];
    this.locales = options.locales || ['en_US']; // Array of locales
    this.packageAlias = options.packageAlias || [];
    this.isDevelopment = process.env.NODE_ENV === 'development';
    this.watchedFiles = new Set();
    this.isWorkspace = process.argv.slice(2).includes('--workspace');
    console.log('I18nWebpackPlugin Initialized');
  }

  generateFile(outputFileSystem, locale) {
    const consolidatedData = {};

    this.namespaces
      .filter((item) => !item.virtual)
      .forEach(({ namespace, packageName }) => {
        let sourceDir;

        if (packageName) {
          // Handle namespaces with packageName
          const aliasEntry = this.packageAlias.find((aliasConfig) => packageName === aliasConfig.packageName);
          let workspacePath = this.isWorkspace ? '../../' : '';
          sourceDir =
            aliasEntry && this.isDevelopment
              ? path.join(process.cwd(), aliasEntry.folderPath, 'locales', namespace) // Local directory
              : path.join(process.cwd(), workspacePath, 'node_modules', packageName, 'locales', namespace); // Fallback to node_modules
        } else {
          // Default to this.sourceDir if no packageName is provided
          sourceDir = path.join(this.sourceDir, namespace);
        }

        const sourceFile = path.join(sourceDir, `${locale}.json`);

        if (fs.existsSync(sourceFile)) {
          try {
            const jsonData = JSON.parse(fs.readFileSync(sourceFile, 'utf-8'));
            if (jsonData.sideNav) {
              Object.assign(consolidatedData, jsonData.sideNav);
            }
          } catch (error) {
            console.error(`Error reading or parsing file: ${sourceFile}`, error);
          }
        } else {
          console.warn(`File not found: ${sourceFile}`);
        }
      });

    const targetFile = path.join(this.targetDir, `${locale}.json`);

    if (this.isDevelopment && outputFileSystem) {
      // Write to Webpack's in-memory file system for development
      outputFileSystem.mkdirSync(this.targetDir, { recursive: true });
      outputFileSystem.writeFileSync(targetFile, JSON.stringify(consolidatedData, null, 2));
    } else {
      // Write to the actual file system for production
      fs.mkdirSync(this.targetDir, { recursive: true });
      fs.writeFileSync(targetFile, JSON.stringify(consolidatedData, null, 2), 'utf-8');
    }

    console.log(`Generated consolidated file: ${targetFile}`);
  }

  apply(compiler) {
    console.log('I18nWebpackPlugin applied');

    compiler.hooks.thisCompilation.tap('I18nWebpackPlugin', (compilation) => {
      const outputFileSystem = this.isDevelopment ? compilation.compiler.outputFileSystem : null;

      this.locales.forEach((locale) => {
        this.generateFile(outputFileSystem, locale);
      });
    });

    if (this.isDevelopment) {
      // Watch files for changes
      compiler.hooks.watchRun.tapAsync('I18nWebpackPlugin', (compiler, callback) => {
        console.log('Checking for changes in locale files...');

        this.namespaces
          .filter((item) => !item.virtual)
          .forEach(({ namespace, packageName }) => {
            let sourceDir;

            if (packageName) {
              const aliasEntry = this.packageAlias.find((aliasConfig) => packageName === aliasConfig.packageName);
              let workspacePath = this.isWorkspace ? '../../' : '';
              sourceDir =
                aliasEntry && this.isDevelopment
                  ? path.join(process.cwd(), aliasEntry.folderPath, 'locales', namespace)
                  : path.join(process.cwd(), workspacePath, 'node_modules', packageName, 'locales', namespace);
            } else {
              sourceDir = path.join(this.sourceDir, namespace);
            }

            this.locales.forEach((locale) => {
              const sourceFile = path.join(sourceDir, `${locale}.json`);

              if (fs.existsSync(sourceFile) && !this.watchedFiles.has(sourceFile)) {
                this.watchedFiles.add(sourceFile);
                console.log(`Watching file: ${sourceFile}`);

                fs.watch(sourceFile, (eventType) => {
                  if (eventType === 'change') {
                    console.log(`File changed: ${sourceFile}`);
                    const outputFileSystem = compiler.outputFileSystem;
                    this.generateFile(outputFileSystem, locale);
                  }
                });
              }
            });
          });

        callback();
      });
    }
  }
}

module.exports = I18nWebpackPlugin;
