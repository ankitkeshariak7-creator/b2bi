const path = require('path');
const fs = require('fs');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const I18nWebpackPlugin = require('./I18nWebpackPlugin');
module.paths.push(path.resolve(process.cwd(), 'node_modules'));

const currentDir = process.cwd();
console.log(currentDir);

const CopyWebpackPlugin = require('copy-webpack-plugin');

const getDevServerStaticConfig = ({ i18nNS, packageAlias, appPrefix }) => {
  const devServerStaticConfig = i18nNS.map(({ namespace, packageName }) => {
    const aliasEntry = packageAlias.find((aliasConfig) => packageName === aliasConfig.packageName);

    return {
      directory: aliasEntry
        ? path.join(currentDir, aliasEntry.folderPath, 'locales', namespace) // Local directory
        : path.join(currentDir, 'node_modules', packageName, 'locales', namespace), // Fallback to node_modules
      publicPath: `/${appPrefix}/locales/${namespace}` // URL path for fetch requests
    };
  });
  return devServerStaticConfig;
};

const getCopyLocaleWebpackPlugin = ({ packageAlias, i18nOptions, appPrefix }, env) => {
  const isWorkspace = process.argv.slice(2).includes('--workspace');
  let workspacePath = isWorkspace ? '../../' : '';
  return new CopyWebpackPlugin({
    patterns: i18nOptions.ns
      .filter((item) => item.packageName !== undefined)
      .map(({ namespace, packageName }) => {
        const aliasEntry = packageAlias.find((aliasConfig) => packageName === aliasConfig.packageName);
        return {
          from:
            aliasEntry && env === 'development'
              ? path.join(currentDir, aliasEntry.folderPath, 'locales', namespace) // Local directory
              : path.join(currentDir, workspacePath, 'node_modules', packageName, 'locales', namespace), // Fallback to node_modules,
          to: path.join('locales', namespace)
        };
      })
  });
};

const getI18nWebpackPlugin = ({ packageAlias, i18nOptions, appPrefix }, env) => {
  console.log('Getting I18nWebpackPlugin');
  return new I18nWebpackPlugin({
    namespaces: i18nOptions.ns, // Add your namespaces,
    locales: i18nOptions.locales,
    packageAlias
  });
};

const getBabelAliases = (packageAlias) => {
  const aliases = {};
  packageAlias.forEach((packageMeta) => {
    aliases[packageMeta.packageName] = path.resolve(currentDir, packageMeta.folderPath, packageMeta.folderPath.includes('style') ? '' : 'src');
  });
  return aliases;
};

const configureHtmls = (webpackConfig, hasLogout, jspConfig = { generateJSP: false, template: '' }) => {
  jspConfig.generateJSP ? console.log('configurings HTMLs & JSP') : console.log('configurings HTMLs');
  if (hasLogout) {
    // Remove the default HtmlWebpackPlugin instance
    webpackConfig.plugins = webpackConfig.plugins.filter((plugin) => !(plugin instanceof HtmlWebpackPlugin));

    // Add multiple entry points
    webpackConfig.entry = {
      main: './src/index.js',
      logout: './src/logout.js'
    };

    // Customize output filenames
    webpackConfig.output.filename = 'static/js/[name].js';

    // Add both HTML pages
    webpackConfig.plugins.push(
      new HtmlWebpackPlugin({
        inject: true,
        chunks: ['main'],
        template: './public/index.html',
        filename: jspConfig.generateJSP ? 'index-cra.html' : 'index.html'
      }),
      new HtmlWebpackPlugin({
        inject: true,
        chunks: ['logout'],
        template: './public/logout.html',
        filename: 'logout.html'
      })
    );

    if (jspConfig.generateJSP) {
      webpackConfig.plugins.push(
        new HtmlWebpackPlugin({
          filename: 'index.jsp',
          templateContent: ({ htmlWebpackPlugin }) => {
            const fs = require('fs');
            const path = require('path');
            const rawTemplate = fs.readFileSync(path.resolve(process.cwd(), jspConfig.template), 'utf8');

            // Filter CSS <link> tags, excluding logout
            const cssTags = htmlWebpackPlugin.tags.headTags
              .filter((tag) => tag.tagName === 'link' && !(tag.attributes?.href || '').includes('logout'))
              .map((tag) => tag.toString())
              .join('\n');

            // Combine head + body tags for JS <script> filtering
            const allScriptTags = [...htmlWebpackPlugin.tags.headTags, ...htmlWebpackPlugin.tags.bodyTags]
              .filter((tag) => tag.tagName === 'script' && !(tag.attributes?.src || '').includes('logout'))
              .map((tag) => tag.toString())
              .join('\n');

            return rawTemplate.replace('<!-- ASSET_PLACEHOLDER_CSS -->', cssTags).replace('<!-- ASSET_PLACEHOLDER_JS -->', allScriptTags);
          },
          inject: false,
          minify: false
        })
      );
    }
  }
};

const getCracoConfigFn = ({ packageAlias, i18nOptions, appPrefix, devServerConfig, hasLogout, jspConfig }) => {
  const cracoConfigFn = ({ env }) => {
    if (env === 'development') {
      const cracoConfig = {
        babel: {
          presets: [],
          plugins: [
            [
              'module-resolver',
              {
                //root: ['./src'],
                alias: {
                  ...getBabelAliases(packageAlias),
                  react: 'react', // Ensure React is resolved from your application's node_modules
                  'react-dom': 'react-dom',
                  i18next: 'i18next'
                  // Add more aliases as needed
                }
              }
            ],
            [
              path.resolve(__dirname, 'babel-plugin-permission-directive.js'),
              {} // no options, but can pass config if needed
            ]
          ]
        },
        webpack: {
          configure: (webpackConfig) => {
            // Find the rule that processes JavaScript/TypeScript files
            const jsRule = webpackConfig.module.rules.find((rule) => rule.oneOf);

            if (jsRule) {
              // Add 'node_modules' to the list of directories to compile with the Babel loader
              //const folderToCompile = path.resolve(currentDir, 'node_modules/@b2bi/es-lib');

              jsRule.oneOf.forEach((loadRule) => {
                if (loadRule.loader && loadRule.loader.includes('babel-loader')) {
                  // Include 'node_modules' in the list of directories to process
                  if (loadRule.include === undefined) {
                    loadRule.include = [];
                  }
                  if (!Array.isArray(loadRule.include)) {
                    loadRule.include = [loadRule.include];
                  }
                  packageAlias.forEach((packageToInclude) => {
                    if (packageToInclude.folderPath) {
                      loadRule.include.push(path.resolve(currentDir, `${packageToInclude.folderPath}`, packageToInclude.folderPath.includes('style') ? '' : 'src'));
                    }
                  });
                  loadRule.resolve = {
                    fullySpecified: false
                  };
                }
              });
            }

            webpackConfig.resolve.plugins = webpackConfig.resolve.plugins.filter((plugin) => !(plugin && plugin.constructor && plugin.constructor.name === 'ModuleScopePlugin'));

            const isWorkspace = process.argv.slice(2).includes('--workspace');
            let workspacePath = isWorkspace ? '../../' : '';
            // Add aliases for the excluded folder if needed
            webpackConfig.resolve.alias = {
              // Add your aliases here
              react: path.resolve(currentDir, workspacePath, './node_modules/react'),
              'react-dom': path.resolve(currentDir, workspacePath, './node_modules/react-dom'),
              'react-router': path.resolve(currentDir, workspacePath, './node_modules/react-router'),
              'react-router-dom': path.resolve(currentDir, workspacePath, './node_modules/react-router-dom'),
              i18next: path.resolve(currentDir, workspacePath, './node_modules/i18next'),
              'react-i18next': path.resolve(currentDir, workspacePath, './node_modules/react-i18next'),
              ...getBabelAliases(packageAlias)
            };

            //console.log('webpackConfig.resolveLoader', webpackConfig.resolveLoader);
            webpackConfig.resolveLoader = {
              modules: ['node_modules']
            };

            configureHtmls(webpackConfig, hasLogout);
            return webpackConfig;
          },
          plugins: [getCopyLocaleWebpackPlugin({ packageAlias, i18nOptions, appPrefix }, env), getI18nWebpackPlugin({ packageAlias, i18nOptions, appPrefix })]
        },
        alias: {
          // Add your aliases here
          ...getBabelAliases(packageAlias)
        },
        /*devServer: (devServerConfig, { env, paths, proxy, allowedHost }) => {
          devServerConfig.static = [devServerConfig.static];
          devServerConfig.static.push(...getDevServerStaticConfig({packageAlias, i18nNS, appPrefix}));
          return devServerConfig;
        }*/
        ...(devServerConfig && { devServer: devServerConfig })
      };
      return cracoConfig;
    } else if (env === 'production') {
      return {
        babel: {
          plugins: [
            [
              path.resolve(__dirname, 'babel-plugin-permission-directive.js'),
              {} // no options, but can pass config if needed
            ]
          ]
        },
        webpack: {
          configure: (webpackConfig) => {
            if (jspConfig) {
              configureHtmls(webpackConfig, hasLogout, jspConfig);
            } else {
              configureHtmls(webpackConfig, hasLogout);
            }
            return webpackConfig;
          },
          plugins: [getCopyLocaleWebpackPlugin({ packageAlias, i18nOptions, appPrefix }, env), getI18nWebpackPlugin({ packageAlias, i18nOptions, appPrefix })]
        }
      };
    }
  };
  return cracoConfigFn;
};

module.exports = {
  getCracoConfigFn
};
