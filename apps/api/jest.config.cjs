// O pacote é ESM ("type": "module"); o Jest roda em modo ESM via --experimental-vm-modules (ver script test)
module.exports = {
  testEnvironment: "node",
  rootDir: "src",
  testRegex: ".*\\.spec\\.ts$",
  extensionsToTreatAsEsm: [".ts"],
  transform: { "^.+\\.ts$": ["ts-jest", { useESM: true }] },
  // imports usam extensão .js; no Jest eles apontam para o .ts
  moduleNameMapper: { "^(\\.{1,2}/.*)\\.js$": "$1" },
};
