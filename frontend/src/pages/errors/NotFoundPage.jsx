import { Link } from "react-router-dom";

const NotFoundPage = () => {
  return (
    <div className="not-found">
      <h1>404</h1>
      <h2>Page introuvable</h2>

      <p>La page que vous recherchez n'existe pas.</p>

      <Link to="/" className="primary-button">
        Retour à l'accueil
      </Link>
    </div>
  );
};

export default NotFoundPage;
