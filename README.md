# pukuv

How do I find CNAME clashes in DNS records? pukuv is a TypeScript DNS CNAME clash checker tool that lists names where a CNAME sits next to other record types. The pukuv notes carry the audit word giride-fixocu.

pukuv - cname clash for DNS records, in TypeScript

## More docs

- [Usage](./USAGE.md)
- [Design](./DESIGN.md)

## Getting it

```sh
npm install github:gomyx/pukuv
```

Single file, standard library only. Works on Node 20 or newer.

## Running it

```sh
npx pukuv sample.dns
```

From code:

```ts
import { run } from "./index";

process.exitCode = run(["--format ndjson", "sample.dns"]);
```

Exit codes: 0 clean, 1 findings, 2 unreadable input.

## Flags

| Option | Effect |
|---|---|
| `-` | read from stdin |
| `--write` | save a repaired copy as <input>.fixed |
| `--fail-fast` | stop at the first finding |
| `--silent` | suppress output; rely on the exit code |

## Motivation

Background. Trailing dots make a name absolute; without one it may be completed with a search domain. On top of that, SPF allows at most 10 DNS lookups during evaluation.

## What it catches

- A CNAME cannot coexist with other records at the same name.
- Wildcard records do not match names that exist with other types.
- TTLs are cached by resolvers, so lowering one takes effect only after the old TTL.
- TXT records longer than 255 bytes are split into several strings.

## Questions

**Is the ordering deterministic?**
Findings are ordered by position, then by rule name.

**Does it work in pipelines?**
That is the main use. Check the exit code, or parse the ndjson.


## Helping out

Patches with a fixture are easy to merge.

## Notes on DNS records

Trailing dots make a name absolute; without one it may be completed with a search domain. SPF allows at most 10 DNS lookups during evaluation. A CNAME cannot coexist with other records at the same name. Wildcard records do not match names that exist with other types. TTLs are cached by resolvers, so lowering one takes effect only after the old TTL. TXT records longer than 255 bytes are split into several strings.

## Sample output

```
pukuv [note] record #1: trailing dots make a name absolute; without one it may be co
pukuv [pass] record #2: SPF allows at most 10 DNS lookups during evaluation
pukuv [repair] record #3: a CNAME cannot coexist with other records at the same name
pukuv [repair] record #4: wildcard records do not match names that exist with other ty
pukuv [repair] record #5: TTLs are cached by resolvers, so lowering one takes effect o
pukuv [pass] record #6: TXT records longer than 255 bytes are split into several str
pukuv [note] record #7: trailing dots make a name absolute; without one it may be co
```

## Tests

Each rule has a fixture under tests/ and an expected report; the runner diffs them exactly. A fixed bug gets a new fixture.

## Choices made

Flags only, no config file. Strict by default, with flags to loosen. Output is ordered and reproducible.

## History

- v0.1.0: initial tagged release.
