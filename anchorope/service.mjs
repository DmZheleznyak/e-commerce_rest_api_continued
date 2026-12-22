// @ts-check
import node from "@prisma/composer/node";
import { compute } from "@prisma/composer-prisma-cloud";

export default compute({
  name: "anchorope",
  deps: {},
  build: node({ module: import.meta.url, dir: "src", entry: "index.js", dependencies: "external" }),
});
