import { useRef } from 'react';
import { Icon } from './Icon.jsx';

export default function DataNotes({ data }) {
  const dialog = useRef(null);
  return (
    <>
      <button className="notes" onClick={() => dialog.current.showModal()}>
        <i>
          <Icon name="database" />
        </i>
        Data notes
      </button>
      <dialog ref={dialog} aria-labelledby="notes-title">
        <div className="dialog-head">
          <h2 id="notes-title">Data notes</h2>
          <button aria-label="Close data notes" onClick={() => dialog.current.close()}>
            ×
          </button>
        </div>
        <p>
          {data.sourceCount} source rows · {data.rows.length} distinct records after deduplication.
        </p>
        <dl>
          <dt>Exact duplicate</dt>
          <dd>
            The October 12 payments-api row appeared twice. Both copies agree on every field, so it
            counts once.
          </dd>
          <dt>Unresolved identity</dt>
          <dd>
            October 19 has separate payments-api and Payments-API records with different values. The
            latter stays in totals under Unresolved identity. Web-gateway has no confirmed record that
            day. Missing days appear as gaps.
          </dd>
          <dt>Missing latency</dt>
          <dd>
            Two observations lack p95 latency. The API preserves null and retains their requests, errors,
            and cost. Average daily p95 latency excludes missing observations and displays N/A when none
            are available.
          </dd>
          <dt>Negative cost</dt>
          <dd>
            Search reported −$130.28 on October 9. This suspicious amount is excluded from cost totals
            pending confirmation.
          </dd>
          <dt>Reliability comparisons</dt>
          <dd>
            Error rate is total errors divided by total requests. Reliability watch compares the final
            two weeks of the selection and ranks services with complete coverage by percentage-point
            increase.
          </dd>
        </dl>
      </dialog>
    </>
  );
}
