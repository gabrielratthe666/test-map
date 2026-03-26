"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";

const MapView = dynamic(() => import("../components/MapView"), { ssr: false });

const defaultGarages = [
  {
    id: 1,
    name: "Garage ABC",
    city: "Montréal",
    status: "À relancer",
    lat: 45.5019,
    lng: -73.5674,
    contact: "Jean Tremblay",
    phone: "514-555-1234",
    next: "Aujourd’hui 15:00",
    note: "Client intéressé par une démo showroom et dégraisseur.",
  },
  {
    id: 2,
    name: "Auto Laval",
    city: "Laval",
    status: "Client",
    lat: 45.6066,
    lng: -73.7124,
    contact: "Sophie Martin",
    phone: "450-555-2100",
    next: "Demain 09:00",
    note: "Déjà client. Suivi mensuel à maintenir.",
  },
  {
    id: 3,
    name: "Pneu Rapide",
    city: "Longueuil",
    status: "Prospect",
    lat: 45.5312,
    lng: -73.5181,
    contact: "Marc Lefebvre",
    phone: "438-555-3322",
    next: "Vendredi 10:30",
    note: "Prospect chaud. Intérêt pour forfait mécanique.",
  },
  {
    id: 4,
    name: "Carrosserie Expert",
    city: "Québec",
    status: "Visite",
    lat: 46.8139,
    lng: -71.2082,
    contact: "Michel Dubois",
    phone: "418-555-7878",
    next: "Lundi 08:30",
    note: "Soumission envoyée. Attente de réponse.",
  },
  {
    id: 5,
    name: "Garage Centre",
    city: "Trois-Rivières",
    status: "À appeler",
    lat: 46.343,
    lng: -72.543,
    contact: "Julie Moreau",
    phone: "819-555-4411",
    next: "Aujourd’hui 17:00",
    note: "Appel à faire avant la fin de journée.",
  },
];

const employees = [
  { id: 1, name: "Marc", state: "En ligne" },
  { id: 2, name: "Sophie", state: "En route" },
  { id: 3, name: "Kevin", state: "Disponible" },
  { id: 4, name: "Julie", state: "En visite" },
];

const initialNotifications = [
  { id: 1, text: "Rappel: Garage ABC dans 30 min" },
  { id: 2, text: "Kevin a ajouté 3 pins aujourd’hui" },
  { id: 3, text: "Nouvelle relance requise: Pneu Rapide" },
];

function statusClass(status) {
  switch (status) {
    case "Client":
      return "status client";
    case "À relancer":
      return "status relancer";
    case "À appeler":
      return "status appeler";
    case "Visite":
      return "status visite";
    default:
      return "status prospect";
  }
}

export default function Page() {
  const [garages, setGarages] = useState(defaultGarages);
  const [selectedId, setSelectedId] = useState(defaultGarages[0].id);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Tous");
  const [notifications, setNotifications] = useState(initialNotifications);
  const [showForm, setShowForm] = useState(false);
  const [pendingCoords, setPendingCoords] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    city: "",
    status: "Prospect",
    contact: "",
    phone: "",
    next: "À planifier",
    note: "",
    lat: "",
    lng: "",
  });

  useEffect(() => {
    const saved = localStorage.getItem("sasq-wash-garages");
    const savedNotifications = localStorage.getItem("sasq-wash-notifications");

    if (saved) {
      const parsed = JSON.parse(saved);
      setGarages(parsed);
      if (parsed[0]) {
        setSelectedId(parsed[0].id);
      }
    }

    if (savedNotifications) {
      setNotifications(JSON.parse(savedNotifications));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("sasq-wash-garages", JSON.stringify(garages));
  }, [garages]);

  useEffect(() => {
    localStorage.setItem("sasq-wash-notifications", JSON.stringify(notifications));
  }, [notifications]);

  const filteredGarages = useMemo(() => {
    return garages.filter((g) => {
      const haystack = `${g.name} ${g.city} ${g.contact}`.toLowerCase();
      const matchesSearch = haystack.includes(search.toLowerCase());
      const matchesFilter = filter === "Tous" ? true : g.status === filter;
      return matchesSearch && matchesFilter;
    });
  }, [garages, search, filter]);

  const selectedGarage = garages.find((g) => g.id === selectedId) || garages[0] || null;

  useEffect(() => {
    if (!selectedGarage && filteredGarages[0]) {
      setSelectedId(filteredGarages[0].id);
    }
  }, [selectedGarage, filteredGarages]);

  function updateNote(note) {
    if (!selectedGarage) return;
    setGarages((current) =>
      current.map((g) => (g.id === selectedGarage.id ? { ...g, note } : g))
    );
  }

  function openFormWithCoords(latlng) {
    setPendingCoords(latlng);
    setFormData((current) => ({
      ...current,
      lat: latlng.lat.toFixed(6),
      lng: latlng.lng.toFixed(6),
    }));
    setShowForm(true);
  }

  function addGarage(e) {
    e.preventDefault();
    const newGarage = {
      id: Date.now(),
      name: formData.name || "Nouveau garage",
      city: formData.city || "Ville inconnue",
      status: formData.status,
      contact: formData.contact || "Contact à compléter",
      phone: formData.phone || "---",
      next: formData.next || "À planifier",
      note: formData.note || "",
      lat: Number(formData.lat),
      lng: Number(formData.lng),
    };

    if (Number.isNaN(newGarage.lat) || Number.isNaN(newGarage.lng)) {
      alert("Ajoute une latitude et une longitude valides.");
      return;
    }

    setGarages((current) => [newGarage, ...current]);
    setSelectedId(newGarage.id);
    setNotifications((current) => [
      { id: Date.now() + 1, text: `Nouveau pin ajouté: ${newGarage.name}` },
      ...current,
    ]);
    setFormData({
      name: "",
      city: "",
      status: "Prospect",
      contact: "",
      phone: "",
      next: "À planifier",
      note: "",
      lat: "",
      lng: "",
    });
    setPendingCoords(null);
    setShowForm(false);
  }

  return (
    <main className="page-shell">
      <section className="app-frame">
        <header className="topbar">
          <div className="brand-block">
            <div className="brand-logo">🦍</div>
            <div>
              <h1>SASQ-WASH CRM</h1>
              <p>Carte réelle • rappels • style mockup foncé</p>
            </div>
          </div>

          <div className="topbar-actions">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher garage, ville, contact..."
            />
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option>Tous</option>
              <option>Prospect</option>
              <option>À appeler</option>
              <option>À relancer</option>
              <option>Visite</option>
              <option>Client</option>
            </select>
          </div>
        </header>

        <div className="dashboard-grid">
          <aside className="left-panel panel">
            <button className="primary-btn" onClick={() => setShowForm(true)}>
              + Ajouter un pin / client
            </button>

            <div className="section-block">
              <div className="section-label">Équipe</div>
              <div className="employee-list">
                {employees.map((employee) => (
                  <div key={employee.id} className="employee-card">
                    <div>
                      <strong>{employee.name}</strong>
                      <span>{employee.state}</span>
                    </div>
                    <div className="online-dot" />
                  </div>
                ))}
              </div>
            </div>

            <div className="section-block grow">
              <div className="section-label">Garages visibles</div>
              <div className="garage-list">
                {filteredGarages.map((garage) => (
                  <button
                    key={garage.id}
                    className={`garage-item ${selectedId === garage.id ? "active" : ""}`}
                    onClick={() => setSelectedId(garage.id)}
                  >
                    <strong>{garage.name}</strong>
                    <span>{garage.city}</span>
                    <small className={statusClass(garage.status)}>{garage.status}</small>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <section className="center-panel">
            <div className="map-card panel">
              <div className="map-header">
                <div>
                  <h2>Carte des clients</h2>
                  <p>Clique sur la carte pour créer un nouveau pin.</p>
                </div>
                <span className="live-pill">Carte interactive réelle</span>
              </div>

              <div className="map-wrap">
                <MapView
                  garages={filteredGarages}
                  selectedGarage={selectedGarage}
                  onSelectGarage={(garage) => setSelectedId(garage.id)}
                  onAddFromMap={openFormWithCoords}
                />
              </div>
            </div>
          </section>

          <aside className="right-panel panel">
            {selectedGarage ? (
              <>
                <div className="detail-card">
                  <div className="detail-header">
                    <div>
                      <h2>{selectedGarage.name}</h2>
                      <p>{selectedGarage.city}, QC</p>
                    </div>
                    <span className={statusClass(selectedGarage.status)}>{selectedGarage.status}</span>
                  </div>

                  <div className="detail-lines">
                    <div><span>Contact</span>{selectedGarage.contact}</div>
                    <div><span>Téléphone</span>{selectedGarage.phone}</div>
                    <div><span>Prochaine relance</span>{selectedGarage.next}</div>
                    <div><span>Latitude</span>{selectedGarage.lat}</div>
                    <div><span>Longitude</span>{selectedGarage.lng}</div>
                  </div>

                  <label className="note-label">Notes</label>
                  <textarea
                    value={selectedGarage.note || ""}
                    onChange={(e) => updateNote(e.target.value)}
                  />

                  <div className="detail-actions">
                    <a className="action-btn solid" href={`tel:${selectedGarage.phone}`}>Appeler</a>
                    <button
                      className="action-btn"
                      onClick={() =>
                        setNotifications((current) => [
                          {
                            id: Date.now(),
                            text: `Rappel ajouté pour ${selectedGarage.name}`,
                          },
                          ...current,
                        ])
                      }
                    >
                      Rappel
                    </button>
                    <a
                      className="action-btn"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://www.google.com/maps?q=${selectedGarage.lat},${selectedGarage.lng}`}
                    >
                      Itinéraire
                    </a>
                  </div>
                </div>

                <div className="mini-stats">
                  <div className="stat-card">
                    <span>Clients</span>
                    <strong>{garages.filter((g) => g.status === "Client").length}</strong>
                  </div>
                  <div className="stat-card">
                    <span>Relances</span>
                    <strong>{garages.filter((g) => g.status === "À relancer").length}</strong>
                  </div>
                </div>

                <div className="notification-card">
                  <h3>Notifications</h3>
                  <div className="notification-list">
                    {notifications.map((item) => (
                      <div className="notification-item" key={item.id}>{item.text}</div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="empty-state">Aucun garage sélectionné.</div>
            )}
          </aside>
        </div>
      </section>

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Ajouter un garage</h3>
                <p>
                  {pendingCoords
                    ? `Coordonnées choisies sur la carte: ${pendingCoords.lat.toFixed(4)}, ${pendingCoords.lng.toFixed(4)}`
                    : "Tu peux entrer les coordonnées manuellement."}
                </p>
              </div>
              <button className="close-btn" onClick={() => setShowForm(false)}>×</button>
            </div>

            <form className="garage-form" onSubmit={addGarage}>
              <input placeholder="Nom du garage" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
              <input placeholder="Ville" value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} required />
              <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                <option>Prospect</option>
                <option>À appeler</option>
                <option>À relancer</option>
                <option>Visite</option>
                <option>Client</option>
              </select>
              <input placeholder="Contact" value={formData.contact} onChange={(e) => setFormData({ ...formData, contact: e.target.value })} />
              <input placeholder="Téléphone" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
              <input placeholder="Prochaine relance" value={formData.next} onChange={(e) => setFormData({ ...formData, next: e.target.value })} />
              <div className="coord-grid">
                <input placeholder="Latitude" value={formData.lat} onChange={(e) => setFormData({ ...formData, lat: e.target.value })} required />
                <input placeholder="Longitude" value={formData.lng} onChange={(e) => setFormData({ ...formData, lng: e.target.value })} required />
              </div>
              <textarea placeholder="Note" value={formData.note} onChange={(e) => setFormData({ ...formData, note: e.target.value })} />
              <button type="submit" className="primary-btn">Créer le pin</button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
