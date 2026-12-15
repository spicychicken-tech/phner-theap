import dns from "node:dns";

export function ensureSrvDnsServers(
  uri: string,
  onFallback?: (previousServers: string[]) => void
): void {
  if (!uri.startsWith("mongodb+srv://")) {
    return;
  }

  const currentServers = dns.getServers();
  const onlyLoopback =
    currentServers.length === 0 ||
    currentServers.every((server) => server === "127.0.0.1" || server === "::1");

  if (onlyLoopback) {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
    onFallback?.(currentServers);
  }
}
