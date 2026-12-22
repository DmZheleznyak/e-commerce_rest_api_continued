// @ts-check
import { appRoot } from "@prisma/composer";
import eCommerceRestApiService from "./service.mjs";
import anchoropeService from "./anchorope/service.mjs";

export default appRoot("e-commerce-api", ({ provision }) => {
  provision(eCommerceRestApiService, { id: "ecommercerestapi" });
  provision(anchoropeService);
});
