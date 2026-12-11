import { useEffect, useState } from "react";
import { getSecteursActifs } from "../../services/secteurService";

const SecteurSelect = ({ value, onChange }) => {
  const [secteurs, setSecteurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSecteurs = async () => {
      try {
        const response = await getSecteursActifs();        
        setSecteurs(response.data || []);
      } catch (error) {
        setError(error.message || "Erreur de chargement des secteurs");
      } finally {
        setLoading(false);
      }
    };

    fetchSecteurs();
  }, []);

  return (
    <div>
      <label htmlFor="secteur">Secteur</label>

      <select
        id="secteur"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={loading || secteurs.length === 0}
      >
        <option value="">
          {loading ? "Chargement..." : "Sélectionner un secteur"}
        </option>

        {secteurs.map((secteur) => (
          <option key={secteur._id} value={secteur._id}>
            {secteur.nom}
          </option>
        ))}
      </select>

      {error && <p>{error}</p>}

      {!loading && !error && secteurs.length === 0 && (
        <p>Aucun secteur actif disponible.</p>
      )}
    </div>
  );
};

export default SecteurSelect;
