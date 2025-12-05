import { execSync } from "child_process";
import { readFileSync } from "fs";
import path from "path";

// Get workspace info
const getWorkspacesInfo = () => {
  const rawOutput = execSync("yarn workspaces info", { encoding: "utf8" });
  const jsonStart = rawOutput.indexOf("{");
  const jsonEnd = rawOutput.lastIndexOf("}");
  return JSON.parse(rawOutput.substring(jsonStart, jsonEnd + 1));
};

// Get the latest published version of a package
const getPublishedVersion = (packageName) => {
  try {
    const result = execSync(`yarn info ${packageName} version --json`, { encoding: "utf8" }).trim();
    return JSON.parse(result).data;
  } catch {
    return null; // Package might not be published yet
  }
};

// Publish a package if its version has changed
const publishPackage = (packagePath, packageName, currentVersion, publishedVersion) => {
  console.log(`Publishing ${packageName}...`);
  execSync(`cd ${packagePath} && yarn publish --non-interactive`, { stdio: "inherit" });
  console.log(`${packageName}@${currentVersion} published successfully.`);
};

const workspaces = getWorkspacesInfo();
let publishedCount = 0;

Object.entries(workspaces).forEach(([workspaceName, workspaceInfo]) => {
  const packagePath = path.resolve(workspaceInfo.location);
  const packageJsonPath = path.join(packagePath, "package.json");
  const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8"));

  if (packageJson.private) {
    console.log(`Skipping private package: ${packageJson.name}`);
    return;
  }

  const currentVersion = packageJson.version;
  const publishedVersion = getPublishedVersion(packageJson.name);

  if (currentVersion !== publishedVersion) {
    console.log(`Version change detected for ${packageJson.name}: ${publishedVersion || "not published"} -> ${currentVersion}`);
    publishPackage(packagePath, packageJson.name, currentVersion, publishedVersion);
    publishedCount++;
  } else {
    console.log(`${packageJson.name} is up-to-date.`);
  }
});

if (publishedCount === 0) {
  console.log("No packages needed publishing.");
} else {
  console.log(`Published ${publishedCount} package(s).`);
}
