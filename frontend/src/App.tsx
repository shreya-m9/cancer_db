import { ChartsColumn } from './components/charts/ChartsColumn';
import { RecordsPanel } from './components/data/RecordsPanel';
import { FilterMenu } from './components/filters/FilterMenu';
import { ConnectionBanner } from './components/layout/ConnectionBanner';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { Header } from './components/layout/Header';

/** The one-page dashboard: header (with filters), then the charts, then the records behind them. */
export default function App() {
  return (
    <DashboardLayout
      header={
        <Header actions={<FilterMenu />} />
      }
    >
      <ConnectionBanner />
      <ChartsColumn />
      <RecordsPanel />
    </DashboardLayout>
  );
}
