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
            pkgs.nodejs_24
            pkgs.bun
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
