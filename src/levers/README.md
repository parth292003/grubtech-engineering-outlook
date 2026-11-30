Lever tests for the dashboard's process-optimisation sections.

1. Extract `model.json` (the `MODEL=` object) and `staff.json` (the `STAFF=` object) from `theatre.html` into this folder.
2. `node runall.js 100` runs every setting 100 times and writes `results.json`.
3. `python3 stats.py` (needs scipy) runs the tests; `python3 pack.py` writes `pack.json`, which is embedded in `index.html` as `window.__PX`.

Roll-out experiments (section "Roll-out"):

4. `node rollout.js 100` runs the eight rollout plans and the bottleneck, risk and operations settings and writes `results2.json`; `node spill.js 100` writes `spill.json`.
5. `python3 stats2.py` prints the tests; `python3 pack2.py` writes `pack2.json`, embedded in `index.html` as `window.__RO`.

The simulator gained, all optional and off by default: `sched` (automation levels by team and week), `facDown` (factory outage), `trust` (extra review effort at go-live), `fq` (factory rework multiplier), `rev` (only these people may approve factory work), `finishFirst` (review and QA ahead of new work) and `keepAll` (return every ticket, open or done).
