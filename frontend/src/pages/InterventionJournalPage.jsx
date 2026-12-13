import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import InterventionJournal from "../components/interventions/InterventionJournal";

export default function InterventionJournalPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  return (
    <div style={{ padding: "25px" }}>
      <button
        onClick={() => navigate(-1)}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          padding: "9px 13px",
          border: "1px solid #e2e8f0",
          borderRadius: "8px",
          background: "white",
          color: "#2563eb",
          cursor: "pointer",
        }}
      >
        <ArrowLeft size={18} />
        Retour
      </button>

      <InterventionJournal interventionId={id} />
    </div>
  );
}
