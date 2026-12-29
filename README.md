# PIONEER
Research and teaching workbench for P vs NP. It does not solve the problem.

## Run
Unzip and open `index.html` in a current browser. No build, server or network needed. On Android, if local files will not load, serve the folder (for example `python -m http.server` in Termux) or host it on any static host.
Data lives in this browser's localStorage; export anything important.

## Test
1. SAT: default sample gives SAT with a verified witness. "Load UNSAT sample" gives UNSAT.
2. SAT input `p cnf 1 1` then `0` (empty clause) gives UNSAT.
3. Zero-sum: `8, -3, 14, -11, 5, 9` gives FOUND. `1, 2, 4` gives NONE. `0` gives FOUND.
4. Lab: the default "pairs only" candidate should fail on some inputs, which are saved.
5. Lab: `while(true){}` should time out.
6. Notebook: save, reload the page, export.

## Limits
DPLL: exponential worst case, 10 s limit, runs on the main thread (the page pauses while solving).
Zero-sum DP: O(n·S) map operations, S = distinct reachable sums (at most 2^n - 1); capped at 500,000.
Candidates run in a Web Worker with a 2 s timeout. This is not a security sandbox: run only your own code. Heap readings are usually unavailable.
The benchmark is a single run per size, so small timings are noisy.

## Changes from pioneer.py
The Python parser drops empty clauses (so an unsatisfiable file can be reported SAT) and ends a clause at each line break. This port follows the 0 terminator.

## References
Cook 1971; Levin 1973; Karp 1972; Davis, Logemann, Loveland 1962; Baker, Gill, Solovay 1975; Razborov, Rudich 1997; Aaronson, Wigderson 2009.
