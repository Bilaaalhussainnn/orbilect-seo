# Dependency security update v35 — 4 December 2026

This update addresses the seven findings supplied by the hosting scanner. It retains runtime-v34 and changes the dependency graph through npm overrides and a regenerated package-lock.json. It does not use npm audit fix --force or change Next.js/React versions.

| Package | Previous affected version | Pinned replacement | Reported findings covered |
| --- | --- | --- | --- |
| cross-spawn | 7.0.6 | 7.1.0 | CVE-2026-137199; CVE-2026-137198 |
| flatted | 3.4.4 | 3.5.0 | GHSA-362p-2g6x-jgj9; GHSA-2pmx-fqfh-7m9p; GHSA-rpvg-j7px-h4mj |
| minimatch | 10.2.6 | 11.0.8 | CVE-2026-140006; CVE-2026-118764 |

The minimatch override applies to versions >=7.0.0 and <11.0.8. The existing minimatch 3.1.5 is retained because legacy ESLint consumers require its callable CommonJS API and it is outside these two advisories' affected ranges. Replacing every minimatch copy with v11 would break those consumers. The modern typescript-eslint dependency resolves to 11.0.8. Node 22 is supported by the new minimatch version.

## Validation

The regenerated lockfile is installed with npm ci, package versions are checked against installed files, and npm ls validates the dependency tree. The v35 regression check covers safe spawn arguments, cyclic flatted JSON, minimatch literal escaping and ESLint configuration loading. The production build, 97-page SEO checks, runtime isolation, Naila recovery and MCP/availability checks are run with the patched dependencies.

The online npm audit for the patched dependency graph reported zero vulnerabilities. Advisory feeds differ: npm's initial report did not enumerate all three flatted advisories supplied by the hosting scanner. The explicit flatted 3.5.0 pin covers the scanner's stated upgrade requirement independently of that audit result. A clean npm audit is a point-in-time dependency scan, not proof that the entire application is free of security issues.

## Deployment evidence

The response header X-Orbilect-Security-Fix: dependency-pins-v35 and health JSON securityFix: dependency-pins-v35 identify the update. Runtime identity stays bounded-io-v34. A source push alone does not prove Hostinger deployed it; the provided verifier checks the live security marker, request-time health, homepage, contact, Naila and retired widget behavior. Hostinger must rescan the new commit/deployment to clear its stored seven-finding report. That private scanner result is not available from this environment.

These dependency alerts do not establish the cause of the reported site outage. The cross-spawn advisories concern Windows command spawning; the hosting report describes a separate Node application availability issue. On the pre-update live check, homepage/contact/health returned 200 with runtime-v34 in approximately 5–6 seconds. The health handler has no upstream IO, and homepage/contact remain prerendered. Further incidents need contemporaneous server logs and request timings rather than another attribution to the already-retired DesignRush route.

## Primary references

- https://github.com/moxystudio/node-cross-spawn/releases/tag/v7.1.0
- https://github.com/advisories/GHSA-ghv9-86vm-4v8m
- https://github.com/advisories/GHSA-m6qr-m48x-3xhh
- https://github.com/advisories/GHSA-c859-jr93-m5j4
- https://github.com/advisories/GHSA-g3hv-75wg-m249
- The supplied scanner identifies the three flatted advisories above and recommends 3.5.0; npm registry metadata and the actual installed package confirm that version exists.
