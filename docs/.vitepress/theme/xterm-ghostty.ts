/** The command that gets rid of "'xterm-ghostty': unknown terminal type", by situation. */
export type Place = "ssh" | "server" | "sudo" | "locked";
export interface Fix { where: string; code: string; note: string }

/** user@host and aliases stay bare, anything else is quoted for the shell. */
export const quote = (host: string) => (/^[\w@.:%+][\w@.:%+-]*$/.test(host) ? host : `'${host.replace(/'/g, "'\\''")}'`);

export function fixes(place: Place, newer: boolean, name: string): Fix[] {
  const host = name.trim() || "user@example.com";
  const bare = host.replace(/^.*@/, "");
  if (place === "ssh" && newer) return [{ where: "On your computer", code: `ghostty +ssh ${quote(host)}`, note: "It copies the entry on the first connection and then opens a normal SSH session." }];
  if (place === "ssh") return [{ where: "On your computer", code: `infocmp -x xterm-ghostty | ssh ${quote(host)} -- tic -x -`, note: "Once per server and user. Then connect as usual." }];
  if (place === "server") return [{ where: "In the session you are in", code: "export TERM=xterm-256color", note: "It works at once and lasts until you log out. Colors and keys are fine, colored underlines are lost." }];
  if (place === "sudo") return [
    { where: "On the server, when the error is gone without sudo", code: "infocmp -x xterm-ghostty | sudo tic -x -", note: "This copies your own entry to the whole system." },
    { where: "On your own computer, in the Ghostty config", code: "shell-integration-features = sudo", note: "Ghostty then keeps the setting that sudo would drop." },
  ];
  return [{ where: "On your computer, in ~/.ssh/config", code: `Host ${bare}\n  SetEnv TERM=xterm-256color`, note: "Nothing changes on the server. It needs OpenSSH 8.7 or newer on your side." }];
}
