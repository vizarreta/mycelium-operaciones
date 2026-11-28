import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();

describe("Configuración PWA y Vercel", () => {
  it("manifest.webmanifest referencia iconos existentes en public/", () => {
    const raw = readFileSync(resolve(root, "public/manifest.webmanifest"), "utf8");
    const manifest = JSON.parse(raw) as {
      name: string;
      start_url: string;
      display: string;
      icons: Array<{ src: string }>;
    };
    expect(manifest.name).toBe("Mycelium Operaciones");
    expect(manifest.start_url).toBe("/");
    expect(manifest.display).toBe("standalone");
    expect(manifest.icons.length).toBeGreaterThanOrEqual(3);
    for (const icon of manifest.icons) {
      expect(existsSync(resolve(root, "public", icon.src.replace(/^\//, "")))).toBe(true);
    }
  });

  it("sw.js y offline.html cubren modo sin conexión con botón Reintentar", () => {
    const sw = readFileSync(resolve(root, "public/sw.js"), "utf8");
    expect(sw).toContain('"/offline.html"');
    expect(sw).toContain("navigate");
    const offline = readFileSync(resolve(root, "public/offline.html"), "utf8");
    expect(offline).toContain("Reintentar");
    expect(offline).toContain("Demo · datos ficticios");
    expect(offline).toContain("localStorage");
  });

  it("vercel.json usa TanStack Start, Bun en instalación y preset Nitro para Vercel", () => {
    const vercel = JSON.parse(readFileSync(resolve(root, "vercel.json"), "utf8")) as {
      framework: string;
      installCommand: string;
      buildCommand: string;
      bunVersion?: string;
    };
    expect(vercel.framework).toBe("tanstack-start");
    expect(vercel.bunVersion).toBeUndefined();
    expect(vercel.installCommand).toContain("bun install");
    expect(vercel.buildCommand).toContain("NITRO_PRESET=vercel");
  });
});
