# Engineering Outlook

A dashboard of insights from a six-month analysis of an engineering organisation's work data, prepared by XSIDL (November 2026). It focuses on engineering process optimisation: where requests wait, loop back and stall, and how an automated engineering flow should work.

- `index.html`: the dashboard (findings from Jira, patterns from the simulation, each optimisation lever tested on its own with statistics, the optimal automated flow, workflow pipeline, capacity, simulations)
- `theatre.html`: 3D what-if theatre running a discrete-event simulation, including new-market entry with and without the software factory
- `pipeline.html`: end-to-end workflow pipeline
- `review.html`: review pack
- `src/`: simulation engine and theatre sources

The lever tests run the same discrete-event simulation (`src/simcore2.js`) 100 times per setting with common random seeds; differences are tested with Welch's t-test (95% confidence intervals, Cohen's d), and ticket lead times are fitted with a log-normal distribution. All modelled figures are estimates and are labelled on the page.
