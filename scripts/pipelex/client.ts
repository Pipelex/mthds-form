import { PipelexApiClient } from '@pipelex/sdk';

let client: PipelexApiClient | undefined;

/**
 * The one client the fixture harness's passes share.
 *
 * It reads `PIPELEX_API_KEY` and `PIPELEX_BASE_URL` (default
 * https://api.pipelex.com) from the environment through the SDK's own
 * defaults; besides `servesPlainHttp` below, nothing in this repo reads them. The SDK is a
 * devDependency, imported as a value here and nowhere under `src/`: lint
 * refuses the import there, and `make assert-bundle` refuses the specifier in
 * every built entry's graph. See docs/dependency-budget.md.
 */
export function getPipelexClient(): PipelexApiClient {
  if (!client) client = new PipelexApiClient();
  return client;
}

/**
 * Whether the deployment the harness talks to is served over plain `http:`,
 * which a local compose stack is. Its object store hands out plain `http:`
 * links to stored texts, which the SDK's bounded `fetchArtifact` refuses
 * unless told to allow them, so a long brief or page from a local stack was
 * refused after its run had been paid for. The harness allows such a link
 * only when the deployment is itself plain `http:`; against the hosted API a
 * plain link stays refused. This reads `PIPELEX_BASE_URL`, the variable the
 * SDK reads for the same deployment, and nothing else.
 */
export function servesPlainHttp(
  baseUrl: string | undefined = process.env.PIPELEX_BASE_URL,
): boolean {
  return baseUrl !== undefined && /^http:\/\//i.test(baseUrl.trim());
}
