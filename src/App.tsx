import { useState } from 'react';
import { clearDb } from './db';
import { importCsvText } from './parse';
import SupplierTab from './SupplierTab';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from 'chart.js';

// Registered here once for the charts in the Search tab
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

export default function App() {
  const [status, setStatus] = useState<string>(
    'Lightyear > Archive & Reporting > Report Type = Line Item Level > Search > Export'
  );
  const [busy, setBusy] = useState(false);
  // Bumped after import/clear so the Search tab reloads its data
  const [dataVersion, setDataVersion] = useState(0);

  async function handleImport() {
    setBusy(true);
    setStatus('Opening file picker…');

    try {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.csv,text/csv';
      input.onchange = async () => {
        try {
          const file = input.files?.[0];
          if (!file) {
            setStatus('Import cancelled.');
            setBusy(false);
            return;
          }

          setStatus(`Reading ${file.name}…`);
          const text = await file.text();

          setStatus(`Importing…`);
          const res = await importCsvText(text, false);

          setStatus(
            `Imported ${res.itemsAdded} items and ${res.pointsAdded} price points.` +
              (res.errors.length ? ` (First error: ${res.errors[0]})` : '')
          );

          setDataVersion((v) => v + 1);
        } catch (e: any) {
          setStatus(`Import failed: ${String(e?.message || e)}`);
        } finally {
          setBusy(false);
        }
      };

      input.click();
    } catch (e: any) {
      setStatus(`Import failed: ${String(e?.message || e)}`);
      setBusy(false);
    }
  }

  async function handleClear() {
    if (!confirm('Clear all imported data from this device?')) return;
    setBusy(true);
    try {
      await clearDb();
      setDataVersion((v) => v + 1);
      setStatus('Database cleared.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wrap">
      <header className="header">
        <div>
          <div className="title">Price History</div>
          <div className="subtitle">
            Import an exported CSV from Lightyear to view pricing history.
          </div>
        </div>

        <button className="btn ghost" disabled={busy} onClick={handleClear}>
          Clear
        </button>
      </header>

      <div className="card">
        <div className="row">
          <button className="btn" disabled={busy} onClick={handleImport}>
            Import CSV
          </button>
        </div>
        <div className="status">{status}</div>
      </div>

      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={true} className="tab active">
          Search
        </button>
      </div>

      <SupplierTab dataVersion={dataVersion} />
    </div>
  );
}
