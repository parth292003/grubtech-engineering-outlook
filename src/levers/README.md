Lever tests for the dashboard's process-optimisation sections.

1. Extract `model.json` (the `MODEL=` object) and `staff.json` (the `STAFF=` object) from `theatre.html` into this folder.
2. `node runall.js 100` runs every setting 100 times and writes `results.json`.
3. `python3 stats.py` (needs scipy) runs the tests; `python3 pack.py` writes `pack.json`, which is embedded in `index.html` as `window.__PX`.
