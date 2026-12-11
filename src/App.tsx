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
  const [busy, setBusy] = useState(false);
  // Bumped after import/clear so the Search tab reloads its data
  const [dataVersion, setDataVersion] = useState(0);

  async function handleImport() {
    setBusy(true);

    try {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.csv,text/csv';
      input.onchange = async () => {
        try {
          const file = input.files?.[0];
          if (!file) {
            setBusy(false);
            return;
          }

          const text = await file.text();

          const res = await importCsvText(text, false);
          if (res.errors.length) console.warn('Import errors:', res.errors);

          setDataVersion((v) => v + 1);
        } catch (e: any) {
          alert(`Import failed: ${String(e?.message || e)}`);
        } finally {
          setBusy(false);
        }
      };

      input.click();
    } catch (e: any) {
      alert(`Import failed: ${String(e?.message || e)}`);
      setBusy(false);
    }
  }

  async function handleClear() {
    if (!confirm('Clear all imported data from this device?')) return;
    setBusy(true);
    try {
      await clearDb();
      setDataVersion((v) => v + 1);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wrap">
      <header className="header">
        <div>
          <div className="title">Price History</div>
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
