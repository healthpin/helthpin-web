import "server-only";

/**
 * Runs a Django call with the signed-in Main Admin's token. The session
 * handling is the same for every admin account; Django's IsMainAdmin
 * permission and per-owner queries are what authorize the call.
 */
export { withAdminToken as withMainAdminToken } from "./adminRequest";
