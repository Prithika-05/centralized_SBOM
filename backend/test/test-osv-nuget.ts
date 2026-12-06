
import { searchOSV } from "../src/services/osvService.js";

async function testNuGetVersions() {
  const packageName = "Newtonsoft.Json";
  const versions = ["12.0.1", "13.0.1", "13.0.3"];

  for (const version of versions) {
    try {
      const results = await searchOSV(
        packageName,
        version,
        "NuGet"
      );

      console.log(`\n${packageName} ${version}`);
      console.log(`Vulnerabilities found: ${results.length}`);

      console.log(JSON.stringify(results, null, 2));
    } catch (error) {
      console.error(`Failed for ${version}:`, error);
    }
  }
}

testNuGetVersions().catch(console.error);
