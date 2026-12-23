const YAML = require("yamljs");
const fs = require("fs");
const path = require("path");

const sourcePath = path.join(__dirname, "swagger.yaml");
const bundlePath = path.join(__dirname, "swagger", "swagger.yaml");
const swaggerPath = fs.existsSync(sourcePath) ? sourcePath : bundlePath;
const swaggerDocument = YAML.load(swaggerPath);
module.exports = swaggerDocument;