import { createHash } from "node:crypto";
import type { Plugin } from "vite";

/**
 * Setzt eine Content-Security-Policy als <meta>-Tag in den Produktions-Build
 * (GitHub Pages kann keine HTTP-Header setzen). Im Dev-Server wird sie nicht
 * eingefügt, weil Vite dort Inline-Skripte für HMR einschleust.
 *
 * Die App kennt keinen Sync-Server und lädt nichts von fremden Hosts,
 * daher ist connect-src nur 'self'. Inline-Skripte im fertigen HTML werden
 * beim Build per sha256 freigegeben, es gibt kein 'unsafe-inline' für Skripte.
 * `frame-ancestors` wirkt in Meta-Tags nicht und steht deshalb nicht drin.
 */
export function cspPlugin(): Plugin {
  return {
    name: "gymapp-csp",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html) {
        const hashes: string[] = [];
        const scriptRe = /<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
        for (const match of html.matchAll(scriptRe)) {
          const body = match[1];
          if (body.trim() === "") continue;
          hashes.push(`'sha256-${createHash("sha256").update(body).digest("base64")}'`);
        }
        const policy = [
          "default-src 'self'",
          `script-src 'self'${hashes.length ? ` ${hashes.join(" ")}` : ""}`,
          "style-src 'self'",
          "img-src 'self' data: blob:",
          "font-src 'self'",
          "connect-src 'self'",
          "worker-src 'self'",
          "manifest-src 'self'",
          "object-src 'none'",
          "base-uri 'none'",
          "form-action 'self'"
        ].join("; ");
        return html.replace(
          /<meta charset="UTF-8" \/>/,
          (m) => `${m}\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`
        );
      }
    }
  };
}
