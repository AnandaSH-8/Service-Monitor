# Service Monitor

A morning dashboard for an operations lead reviewing the October 1–30, 2026 usage snapshot. The opening view shows traffic, weighted error rate, and net cost. Reliability watch flags **search**. Its error rate rose from **0.84%** on October 17–23 to **2.70%** on October 24–30, when 42,156 of 1,564,182 requests failed. Choose **Inspect search** to see its daily error trend.

## Run

With Node.js 22.12 or later and npm installed, run this command from the repository root.

```sh
npm start
```

The first run installs the locked dependencies, builds the Vite frontend, and starts Express. Open [the dashboard](http://127.0.0.1:3000). An alternate port can be set with `PORT`. Later starts reuse installed dependencies. The app reads the supplied JSON locally and requires no credentials.

## Explore the data

- The service and inclusive date filters update all three totals, the chart, the reliability comparison, and the service table. Relative ranges end on the newest date in the file.
- Switch the trend between requests, error rate, and cost. Search the table to locate a service. Select a row to inspect it.
- Error rate uses total errors divided by total requests. Money is summed in integer cents. Daily values are grouped by UTC calendar date.
- Reliability watch compares the last seven days of the selected period with the preceding seven. Only services observed on each of those 14 days qualify. The largest positive percentage-point change appears first. A shorter range explicitly shows that the comparison is unavailable.

## Data decisions

The source has 241 rows across eight named services and four regions. The API cleans a copy in memory. The supplied file is preserved in the repository.

| Observation | Handling |
| --- | --- |
| The October 12 payments-api record appears twice. | Count one copy when all source fields match. The result has 240 distinct records. |
| October 19 has two different records labeled payments-api and Payments-API in the same region. Web-gateway is missing that day. | Keep the lowercase record under payments-api. Count the capitalized record once under **Unresolved identity** and retain its original label in the API. Its 588,035 requests remain in overall totals. Assigning it to web-gateway would need confirmation from the data owner. |
| Media-resize on October 5 and auth-api on October 15 have null p95 latency. | Preserve null. Their traffic and costs still count. Daily p95 values alone are insufficient to calculate a period-wide p95. |
| Search has a cost of −$130.28 on October 9. | Include the signed value in net cost and surface it in Data notes. Its cause is unknown. |
| A selected service can have a missing day. | Draw a gap in its chart. For a selection with no observations, show unavailable metrics. |

Full-period checks give **44,817,354 requests**, **168,255 errors**, and **$16,730.00 net cost**. The dashboard also explains these decisions in **Data notes**.

## Implementation

| Location | Responsibility |
| --- | --- |
| `backend/` | Node.js and Express. Read the snapshot, remove exact duplicates, flag data-quality issues, and serve the API and built frontend. |
| `frontend/src/` | React components, filtering, weighted metrics, Tailwind CSS, and Recharts visualizations. |
| `test/` | Node.js tests covering data handling, control totals, incomplete weeks, and the HTTP API. |
| `scripts/start.js` | One-command setup, Vite build, and launch. |

`GET /api/usage` returns the distinct rows, duplicate count, issue list, and available date bounds. The tiny snapshot fits comfortably in one response, so service and date filtering happen locally without another request.

After the first start, run `npm test` for the test suite or `npm run build` for a production build.

## One thing I would change

I would ask the data producer to include a stable service ID with each observation. That would let the dashboard attribute records with inconsistent display names and validate expected daily coverage before showing a reliability comparison.

The dataset comes from the [take-home brief](https://hiring.safeai.global/datasets/service-usage.json).
