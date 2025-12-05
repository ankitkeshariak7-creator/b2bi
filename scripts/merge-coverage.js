import fs from 'fs';
import path from 'path';
import pkg from 'istanbul-lib-coverage';
import { createContext } from 'istanbul-lib-report';
import { create as createReport } from 'istanbul-reports';

const { createCoverageMap } = pkg;
const packages = ['packages/utils', 'packages/shell', 'packages/shell-components'];
const map = createCoverageMap({});

packages.forEach((pkg) => {
  const coveragePath = path.join(process.cwd(), pkg, 'build/reports/jest', 'coverage-final.json');
  if (fs.existsSync(coveragePath)) {
    const coverage = JSON.parse(fs.readFileSync(coveragePath, 'utf-8'));
    map.merge(coverage);
  }
});

const context = createContext({
  dir: path.join(process.cwd(), 'combined-coverage-report'),
  coverageMap: map
});

createReport('html').execute(context);
createReport('lcovonly').execute(context);
createReport('text-summary').execute(context);
