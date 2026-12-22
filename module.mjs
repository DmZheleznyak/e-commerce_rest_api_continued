// @ts-check
import { appRoot } from "@prisma/composer";
import eCommerceRestApiService from "./service.mjs";

export default appRoot("e-commerce-api", ({ provision }) => {
  provision(eCommerceRestApiService, { id: "ecommercerestapi" });
});
