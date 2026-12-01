# Service Monitor

A morning dashboard for an operations lead reviewing the October 1–30, 2026 usage snapshot. The opening view shows traffic, weighted error rate, and total cost. Reliability watch flags **search**. Its error rate rose from **0.84%** on October 17–23 to **2.70%** on October 24–30, when 42,156 of 1,564,182 requests failed. Choose **Inspect search** to see its daily error trend.

## Run with one command

With Node.js 22.12 or later and npm installed, run this command from the repository root.

```sh
npm start
```

On a fresh checkout, `npm start` installs the locked dependencies automatically. It uses `concurrently` to start the Vite frontend and Express API together in the same terminal. Open [the dashboard](http://127.0.0.1:3000).

Press `Ctrl+C` to stop both processes. Later starts reuse the installed dependencies. Vite forwards `/api` requests to Express on port 3001 by default. Set `PORT` to change the backend port.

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
| Media-resize on October 5 and auth-api on October 15 have null p95 latency. | Preserve null. Their traffic and costs still count. The table shows **Average daily p95 latency**, the arithmetic mean of available daily p95 observations for each service. Missing latency displays N/A when the selection contains no valid observations. |
| Search has a cost of −$130.28 on October 9. | Flag the suspicious amount and exclude it from spend pending confirmation. Its traffic still counts. A selection with no valid costs shows N/A. |
| A selected service can have a missing day. | Draw a gap in its chart. For a selection with no observations, show unavailable metrics. |

Validation also checks calendar dates, required identifiers, and nonnegative integer traffic counts. Rows with missing required fields or more errors than requests are flagged and skipped. Missing or invalid cost and latency affect only their own metrics. Zero-request rows are flagged, and a zero denominator yields an unavailable error rate.

Full-period checks give **44,817,354 requests**, **168,255 errors**, and **$16,860.28 total cost**. The dashboard also explains these decisions in **Data notes**.

## Implementation

| Location | Responsibility |
| --- | --- |
| `backend/` | Node.js and Express. Read the snapshot, remove exact duplicates, flag data-quality issues, and serve the API and built frontend. |
| `frontend/src/` | React components, filtering, weighted metrics, Tailwind CSS, and Recharts visualizations. |
| `test/` | Node.js tests covering data handling, control totals, incomplete weeks, and the HTTP API. |
| `scripts/start.js` | One-command dependency setup and concurrent frontend/backend launch. |

`GET /api/usage` returns the distinct rows, duplicate count, issue list, and available date bounds. The tiny snapshot fits comfortably in one response, so service and date filtering happen locally without another request.

After the first start, run `npm test` for the test suite or `npm run build` for a production build.

The dataset comes from the [take-home brief](https://hiring.safeai.global/datasets/service-usage.json).

## Deploy to Render and Vercel

1. In Render, create a **Web Service** from this repository on `main`. Leave the root directory blank. Select Node, set the build command to `npm ci --omit=dev`, and set the start command to `node backend/server.js`.
2. Add the Render environment variable `HOST=0.0.0.0` and set the health check path to `/api/usage`. Deploy the service. Express reads the port assigned by Render.
3. Open the Render service URL followed by `/api/usage`. Confirm the JSON includes `"sourceCount":241`, then copy the service's HTTPS origin.
4. In Vercel, import the same repository and keep the repository root as the project directory. Set `RENDER_API_ORIGIN` to the HTTPS origin from step 3 for Production and Preview. The checked-in `vercel.mjs` configures the Vite build, publishes `dist/`, and forwards `/api/usage` to Render.
5. Deploy and open the Vercel URL. The full-period cost should be **$16,860.28**. To verify routing independently, open `/api/usage` on the Vercel domain and compare its JSON with the Render response. Redeploy Vercel after changing the API origin.
