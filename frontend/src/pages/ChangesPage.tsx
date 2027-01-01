import PageHeader from "../components/PageHeader";
import RecentChangesList from "../features/audit-log/RecentChangesList";

const LIMIT = 50; // mehr gibt das Backend auf einmal nicht heraus

// Seite: Zuletzt geändert – die letzten Einträge aus dem Audit-Log. Eigener Eintrag in der Seitenleiste.
export default function ChangesPage() {
  return (
    <>
      <PageHeader title="Zuletzt geändert" description={`Die letzten ${LIMIT} Änderungen aller Hotels, neueste zuerst`} />
      <RecentChangesList limit={LIMIT} />
    </>
  );
}
