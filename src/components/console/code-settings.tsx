import type { CodeSettings } from "./console-store";

export function describeFormat(s: CodeSettings): string {
  return `${s.length} caractères · ${s.mode === "userpass" ? "user + mot de passe" : "voucher (user = mot de passe)"}`;
}
