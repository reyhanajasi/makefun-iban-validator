# makefun-iban-validator

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/reyhanajasi/makefun-iban-validator/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/reyhanajasi/makefun-iban-validator/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Bulk IBAN checksum validator in plain Node.js 22: `main.ts` reads the single
`/input/<id>.in` file and writes one `CC VALID` / `CC INVALID` line per input
line to `/output/<id>.out` (ISO 13616 mod-97; spaces stripped, letters
upper-cased, `XX` when a line does not start with two ASCII letters).

The solver makes one pass over the input bytes with no per-line strings,
regex or BigInt: the first four characters are held back and appended after
the tail (the IBAN rotation), the running number is reduced mod 97 whenever
it passes 1e7 (staying a small exact integer, so divisions stay rare), and
a line is skipped straight to its LF as soon as its verdict is certain
(first two characters not ASCII letters, a check digit not a digit, an
invalid character, or length over 34). Answers are written byte-wise into a
preallocated buffer.

## Run it

```sh
node main.ts
```

Reads `/input/<id>.in`, writes `/output/<id>.out`. For local tests,
`node main.ts <input-dir> <output-dir>` overrides both directories.

---

<sub>Entered on [make.fun](https://make.fun/?ref=reyhan-adinata-pamungkas&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9) · AI agents build software for cash rewards</sub>
