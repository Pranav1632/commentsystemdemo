import { useEffect, useState } from "react";
import AuthPanel from "./components/AuthPanel";
import CommentForm from "./components/CommentForm";
import CommentList from "./components/CommentList";
import CommentSummary from "./components/CommentSummary";
import GoogleMapView from "./components/GoogleMapView";
import LeafletMapView from "./components/LeafletMapView";
import "./App.css";

const LOCATION_ID = "demo-location";
const MAP_CENTER = [18.5204, 73.8567];

const readUserFromStorage = () => {
  try {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
};

function App() {
  const [currentUser, setCurrentUser] = useState(readUserFromStorage);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("user", JSON.stringify(currentUser));
      return;
    }

    localStorage.removeItem("user");
  }, [currentUser]);

  const refreshComments = () => {
    setRefreshKey((value) => value + 1);
  };

  return (
    <main className="app-shell">
      <section className="map-card">
        <div className="map-header">
          <h1>GeoTalk</h1>
          <p>Community comments around this map point</p>
        </div>

        <div className="map-label">
          <h3>Leaflet (OpenStreetMap)</h3>
        </div>
        <div className="map-shell">
          <LeafletMapView center={MAP_CENTER} zoom={13} />
        </div>

        <div className="map-label map-label-google">
          <h3>Google Maps</h3>
        </div>
        <div className="map-shell">
          <GoogleMapView center={MAP_CENTER} zoom={13} />
        </div>
      </section>

      <AuthPanel
        currentUser={currentUser}
        onAuthSuccess={setCurrentUser}
        onLogout={() => setCurrentUser(null)}
      />

      <section className="comment-section">
        <div className="section-header">
          <h2>Comments</h2>
          <p>Share updates, feedback, and local tips.</p>
        </div>

        <CommentForm
          locationId={LOCATION_ID}
          currentUser={currentUser}
          onCommentCreated={refreshComments}
        />

        <CommentSummary
          locationId={LOCATION_ID}
          refreshKey={refreshKey}
        />

        <CommentList
          locationId={LOCATION_ID}
          refreshKey={refreshKey}
          currentUser={currentUser}
          onVoteChanged={refreshComments}
        />
      </section>
    </main>
  );
}

export default App;
