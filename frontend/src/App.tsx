import { ChartsColumn } from './components/charts/ChartsColumn';
import { CasesPanel } from './components/data/CasesPanel';
import { GenesPanel } from './components/data/GenesPanel';
import { ActiveFilters } from './components/filters/ActiveFilters';
import { FilterMenu } from './components/filters/FilterMenu';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { Header } from './components/layout/Header';

/** The one-page dashboard: header (with filters), then data panels (left) and charts (right). */
export default function App() {
  return (
    <DashboardLayout
      header={
        <Header actions={<FilterMenu />}>
          <ActiveFilters />
        </Header>
      }
      left={
        <>
          <CasesPanel />
          <GenesPanel />
        </>
      }
      right={<ChartsColumn />}
    />
  );
}
