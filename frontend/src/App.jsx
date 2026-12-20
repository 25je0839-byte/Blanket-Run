import { useState, useEffect } from "react";
import "./App.css";

const initialInventory = [
  { id: 1, point: "Central Collection Hub", location: "Dhanbad", blankets: 120, jackets: 80 },
  { id: 2, point: "City Community Center", location: "Dhanbad", blankets: 75, jackets: 45 },
  { id: 3, point: "Railway Donation Point", location: "Dhanbad", blankets: 60, jackets: 35 }
];

const initialRequests = [
  { id: 1, shelter: "Hope Shelter", location: "Dhanbad", item: "Blankets", quantity: 40, priority: "High", status: "Pending" },
  { id: 2, shelter: "Sunrise Home", location: "Dhanbad", item: "Jackets", quantity: 25, priority: "Medium", status: "Pending" },
  { id: 3, shelter: "Winter Care Center", location: "Dhanbad", item: "Blankets", quantity: 30, priority: "High", status: "Pending" }
];

const initialDeliveries = [
  { id: 101, shelter: "Hope Shelter", volunteer: "Rahul", item: "Blankets", quantity: 20, status: "Claimed" },
  { id: 102, shelter: "Sunrise Home", volunteer: "Priya", item: "Jackets", quantity: 15, status: "In Transit" }
];

function App() {
  const [page, setPage] = useState("Dashboard");
  const [inventory, setInventory] = useState(() => {
     return JSON.parse(localStorage.getItem("inventory")) || initialInventory;
  });
  const [requests, setRequests] = useState(() => {
     return JSON.parse(localStorage.getItem("requests")) || initialRequests;
  });
  const [deliveries, setDeliveries] = useState(() => {
  return JSON.parse(localStorage.getItem("deliveries")) || initialDeliveries;
  });
  const [message, setMessage] = useState("");
  useEffect(() => {
      localStorage.setItem("inventory", JSON.stringify(inventory));
    }, [inventory]);

    useEffect(() => {
      localStorage.setItem("requests", JSON.stringify(requests));
    }, [requests]);

    useEffect(() => {
      localStorage.setItem("deliveries", JSON.stringify(deliveries));
    }, [deliveries]);

  const totalBlankets = inventory.reduce((s, x) => s + x.blankets, 0);
  const totalJackets = inventory.reduce((s, x) => s + x.jackets, 0);
  const pending = requests.filter(x => x.status === "Pending").length;

  function notify(text) {
    setMessage(text);
    setTimeout(() => setMessage(""), 2500);
  }

  function addRequest(e) {
    e.preventDefault();

    const form = new FormData(e.target);

    const request = {
      id: Date.now(),
      shelter: form.get("shelter"),
      location: form.get("location"),
      item: form.get("item"),
      quantity: Number(form.get("quantity")),
      priority: form.get("priority"),
      status: "Pending"
    };

    setRequests([...requests, request]);
    e.target.reset();
    notify("Shelter request added successfully!");
  }

  function claimDelivery(request) {
    const existing = deliveries.find(
      d => d.requestId === request.id
    );

    if (existing) {
      notify("This request has already been claimed!");
      return;
    }

    const point = inventory.find(
      p => p.location.toLowerCase() === request.location.toLowerCase()
    );

    if (!point) {
      notify("No collection point found for this location.");
      return;
    }

    const key = request.item === "Blankets" ? "blankets" : "jackets";

    if (point[key] < request.quantity) {
      notify("Not enough stock available!");
      return;
    }

    setInventory(inventory.map(p =>
      p.id === point.id
        ? { ...p, [key]: p[key] - request.quantity }
        : p
    ));

    setDeliveries([
      ...deliveries,
      {
        id: Date.now(),
        requestId: request.id,
        shelter: request.shelter,
        volunteer: "You",
        item: request.item,
        quantity: request.quantity,
        status: "Claimed"
      }
    ]);

    setRequests(requests.map(r =>
      r.id === request.id ? { ...r, status: "Claimed" } : r
    ));

    notify("Delivery claimed! Stock updated.");
  }

  function updateDelivery(id) {
    setDeliveries(deliveries.map(d => {
      if (d.id !== id) return d;

      const steps = ["Claimed", "Picked Up", "In Transit", "Delivered"];
      const next = steps[steps.indexOf(d.status) + 1] || "Delivered";

      return { ...d, status: next };
    }));

    notify("Delivery status updated!");
  }

  const menu = ["Dashboard", "Inventory", "Shelter Requests", "Deliveries"];

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>❄ Blanket Run</h2>
        <p className="tagline">Winter relief, coordinated.</p>

        <div className="nav">
          {menu.map(item => (
            <button
              key={item}
              className={page === item ? "active" : ""}
              onClick={() => setPage(item)}
            >
              {item === "Dashboard" && "▦ "}
              {item === "Inventory" && "📦 "}
              {item === "Shelter Requests" && "🏠 "}
              {item === "Deliveries" && "🚚 "}
              {item}
            </button>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div>❄ Winter Hacks 2026</div>
          <small>Frozen Minds Team</small>
        </div>
      </aside>

      <main className="main">
        <header>
          <div>
            <p className="eyebrow">WINTER RELIEF MANAGEMENT</p>
            <h1>{page}</h1>
          </div>
          <div className="user">👤 Volunteer</div>
        </header>

        {message && <div className="toast">{message}</div>}

        {page === "Dashboard" && (
          <>
            <section className="welcome">
              <div>
                <p>WINTER RELIEF NETWORK</p>
                <h2>Every donation brings warmth. ❄️</h2>
                <span>Coordinate donations, support shelters and deliver warmth to those who need it.</span>
              </div>
              <div className="snow">❄️</div>
            </section>

            <h3 className="section-title">Overview</h3>

            <section className="stats">
              <div className="stat-card">
                <span>🧣</span>
                <p>Total Blankets</p>
                <h2>{totalBlankets}</h2>
              </div>
              <div className="stat-card">
                <span>🧥</span>
                <p>Total Jackets</p>
                <h2>{totalJackets}</h2>
              </div>
              <div className="stat-card">
                <span>🏠</span>
                <p>Pending Requests</p>
                <h2>{pending}</h2>
              </div>
              <div className="stat-card">
                <span>🚚</span>
                <p>Active Deliveries</p>
                <h2>{deliveries.filter(d => d.status !== "Delivered").length}</h2>
              </div>
            </section>

            <section className="panel">
              <h3>Recent Shelter Requests</h3>
              {requests.slice(-5).reverse().map(r => (
                <div className="row" key={r.id}>
                  <div>
                    <strong>{r.shelter}</strong>
                    <p>{r.item} · {r.quantity} units</p>
                  </div>
                  <span className={`badge ${r.status.toLowerCase()}`}>{r.status}</span>
                </div>
              ))}
            </section>
          </>
        )}

        {page === "Inventory" && (
          <section className="panel">
            <h3>Collection Point Inventory</h3>
            <p className="muted">Available winter donations across collection points.</p>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Collection Point</th>
                    <th>Location</th>
                    <th>Blankets</th>
                    <th>Jackets</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.map(p => (
                    <tr key={p.id}>
                      <td>{p.point}</td>
                      <td>{p.location}</td>
                      <td>{p.blankets}</td>
                      <td>{p.jackets}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {page === "Shelter Requests" && (
          <>
            <section className="panel">
              <h3>Create a Shelter Request</h3>

              <form onSubmit={addRequest} className="request-form">
                <input name="shelter" placeholder="Shelter name" required />
                <input name="location" placeholder="Location (Dhanbad)" required />

                <select name="item">
                  <option>Blankets</option>
                  <option>Jackets</option>
                </select>

                <input name="quantity" type="number" min="1" placeholder="Quantity" required />

                <select name="priority">
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>

                <button className="primary">Add Request</button>
              </form>
            </section>

            <section className="panel">
              <h3>All Shelter Requests</h3>

              {requests.map(r => (
                <div className="row" key={r.id}>
                  <div>
                    <strong>{r.shelter}</strong>
                    <p>{r.location} · {r.item} · {r.quantity} units</p>
                    <small>Priority: {r.priority}</small>
                  </div>

                  <div className="actions">
                    <span className={`badge ${r.status.toLowerCase()}`}>{r.status}</span>
                    {r.status === "Pending" &&
                      <button className="small-btn" onClick={() => claimDelivery(r)}>
                        Claim
                      </button>
                    }
                  </div>
                </div>
              ))}
            </section>
          </>
        )}

        {page === "Deliveries" && (
          <section className="panel">
            <h3>Volunteer Deliveries</h3>

            {deliveries.map(d => (
              <div className="delivery-card" key={d.id}>
                <div>
                  <strong>{d.shelter}</strong>
                  <p>{d.item} · {d.quantity} units</p>
                  <small>Volunteer: {d.volunteer}</small>
                </div>

                <div className="actions">
                  <span className={`badge ${d.status.toLowerCase().replace(" ", "-")}`}>
                    {d.status}
                  </span>
                  {d.status !== "Delivered" &&
                    <button className="small-btn" onClick={() => updateDelivery(d.id)}>
                      Update Status
                    </button>
                  }
                </div>
              </div>
            ))}
          </section>
        )}

        <footer>
          Blanket Run · Built by Frozen Minds · Winter Hacks 2026
        </footer>
      </main>
    </div>
  );
}

export default App;