# References

- Russ Cox, ["Regular Expression Matching Can Be Simple And Fast"](https://swtch.com/~rsc/regexp/regexp1.html). Thompson's construction, NFA simulation, the a?ⁿaⁿ complexity family, lazy ("on-the-fly") DFA construction.
- Russ Cox, ["Regular Expression Matching: the Virtual Machine Approach"](https://swtch.com/~rsc/regexp/regexp2.html). The historical attribution of the regex-to-NFA construction to both Thompson and McNaughton/Yamada.
- Google, [RE2 README](https://github.com/google/re2) (`main` branch). RE2's own stated linear-time guarantee and its explicit no-backreferences design principle.
- Rust `regex` crate, [docs.rs reference documentation](https://docs.rs/regex/latest/regex/).
- OWASP, ["Regular expression Denial of Service - ReDoS"](https://owasp.org/www-community/attacks/Regular_expression_Denial_of_Service_-_ReDoS). The evil-regex definition and the `(a+)+` path-count doubling example.

Last verified: 2026-12-11. Expert sign-off: pending.
