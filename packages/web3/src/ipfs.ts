export interface IpfsLocation {
  cid: string;
  path: string;
  query: string;
  fragment: string;
}

const CID_PATTERN = /^(?:Qm[1-9A-HJ-NP-Za-km-z]{44}|b[a-z2-7]{20,})$/i;

export function parseIpfsUri(input: string): IpfsLocation {
  const trimmed = input.trim();
  const match = /^ipfs:\/\/(?:ipfs\/)?([^/?#]+)(\/[^?#]*)?(\?[^#]*)?(#.*)?$/i.exec(trimmed);
  if (!match || !CID_PATTERN.test(match[1])) throw new TypeError("Invalid IPFS URI or CID");
  return { cid: match[1], path: match[2] ?? "", query: match[3] ?? "", fragment: match[4] ?? "" };
}

export function ipfsToGatewayUrl(input: string, options: { gateway?: string; mode?: "path" | "subdomain" } = {}): string {
  const source = input.trim().startsWith("ipfs://") ? input.trim() : "ipfs://" + input.trim();
  const location = parseIpfsUri(source);
  const gateway = new URL(options.gateway ?? "https://ipfs.io");
  if (gateway.protocol !== "https:" && gateway.protocol !== "http:") throw new TypeError("Gateway must be HTTP(S)");
  if (options.mode === "subdomain") {
    gateway.hostname = location.cid.toLowerCase() + ".ipfs." + gateway.hostname;
    gateway.pathname = location.path || "/";
  } else {
    gateway.pathname = gateway.pathname.replace(/\/+$/g, "") + "/ipfs/" + location.cid + location.path;
  }
  gateway.search = location.query;
  gateway.hash = location.fragment;
  return gateway.toString();
}
