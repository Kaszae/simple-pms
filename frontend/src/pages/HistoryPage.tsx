import PageHeader from "../components/PageHeader";
import HistoryList from "../features/audit-log/HistoryList";

// Seite: Verlauf – alle Änderungen aus dem Audit-Log, nach Wochen gruppiert. Eigener Eintrag in der Seitenleiste.
export default function HistoryPage() {
  return (
    <>
      <PageHeader title="Verlauf" description="Alle Änderungen aller Hotels, neueste zuerst" />
      <HistoryList />
    </>
  );
}
