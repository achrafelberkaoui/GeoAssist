import PageHeader from "../../components/common/PageHeader";

const PlaceholderPage = ({ title, description }) => {
  return (
    <div>
      <PageHeader title={title} description={description} />

      <div className="content-card placeholder-card">
        <div className="empty-icon">
          <span>✦</span>
        </div>

        <h3>Cette page sera bientôt disponible</h3>

        <p>
          Nous allons développer cette fonctionnalité dans les prochaines étapes
          de GeoAssist.
        </p>
      </div>
    </div>
  );
};

export default PlaceholderPage;
