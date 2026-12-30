{
  description = "losa.dev: Astro site and contact Worker";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";

  outputs =
    { nixpkgs, ... }:
    let
      systems = [
        "aarch64-linux"
        "x86_64-linux"
        "aarch64-darwin"
      ];
      forEachSystem = f: nixpkgs.lib.genAttrs systems (system: f nixpkgs.legacyPackages.${system});
    in
    {
      devShells = forEachSystem (pkgs: {
        default = pkgs.mkShellNoCC {
          packages = [
            pkgs.nodejs_26
            # Use the same upstream Bun release as CI until nixpkgs catches up.
            (pkgs.bun.overrideAttrs (
              final: prev:
              {
                version = pkgs.lib.removePrefix "bun@" (
                  builtins.fromJSON (builtins.readFile ./package.json)
                ).packageManager;
                src = final.passthru.sources.${pkgs.stdenv.hostPlatform.system};
                passthru = prev.passthru // {
                  sources = builtins.mapAttrs (
                    _: { asset, hash }:
                    pkgs.fetchurl {
                      url = "https://github.com/oven-sh/bun/releases/download/bun-v${final.version}/bun-${asset}.zip";
                      inherit hash;
                    }
                  ) {
                    aarch64-darwin = {
                      asset = "darwin-aarch64";
                      hash = "sha256:f194c2c97c18cf3b1e55b5be86bcc6f31d8fb614e196da266986df44027e6e67";
                    };
                    aarch64-linux = {
                      asset = "linux-aarch64";
                      hash = "sha256:24f0230bcb70747cf48920197a22ba4e057d67636381a3a764b6a77f7062f159";
                    };
                    x86_64-linux = {
                      asset = "linux-x64-baseline";
                      hash = "sha256:95e57eecbe15d4570b0353bad0e9eee33656c8a4e533aee867781adbe2da701d";
                    };
                  };
                };
              }
            ))
            # Local contact Worker: wrangler dev --config worker/wrangler.jsonc
            pkgs.wrangler
            # Font subsetting (pyftsubset; woff2 needs brotli) and image comparison scripts
            (pkgs.python3.withPackages (ps: [
              ps.fonttools
              ps.brotli
              ps.pillow
            ]))
          ];
        };
      });
    };
}
