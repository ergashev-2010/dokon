// App.js
import { useState } from "react";
import { BrowserRouter, Routes, Route, useNavigate, Navigate } from "react-router-dom";
import Dokonbir from "./components/Dokonbir";
import Dokonuch from "./components/Dokonuch";
import Dokontor from "./components/Dokontor";


// ================= PrivateRoute =================
function PrivateRoute({ accessGranted, children }) {
  if (!accessGranted) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

// ================= Navbar =================
function Navbar({ accessGranted, onLogout }) {
  const navigate = useNavigate();

  const handleLogoClick = () => {
    if (accessGranted) {
      onLogout();       // logout qilamiz
    }
    navigate("/login"); // login sahifasiga yo‘naltiramiz
  };

  const handleNavigate = (path) => {
    if (accessGranted) {
      navigate(path);
    } else {
      navigate("/login");
    }
  };

  return (
    <header className="App-header d-flex justify-content-between align-items-center px-4 fixed">
      <div className="fw-bold gap-2 d-flex align-items-center">
        <p
          className="mt-4"
          style={{ cursor: "pointer" }}
          onClick={handleLogoClick}
        >
          LOGO
        </p>
        <p
          className="mt-4"
          style={{ cursor: "pointer" }}
          onClick={() => handleNavigate("/")}
        >
          | Sotish |
        </p>
        <p
          className="mt-4"
          style={{ cursor: "pointer" }}
          onClick={() => handleNavigate("/dok-uch")}
        >
          Sotuv jadvali
           |
        </p>
        <p
          className="mt-4"
          style={{ cursor: "pointer" }}
          onClick={() => handleNavigate("/dok-tor")}
        >
          Product jadval
        </p>
      </div>
      <button
        className="btn btn-outline-light btn-sm"
        onClick={() => {
          onLogout();
          navigate("/login");
        }}
      >
        Logout
      </button>
    </header>
  );
}

// ================= Layout =================
function Layout({ children, accessGranted, onLogout }) {
  return (
    <div>
      <Navbar accessGranted={accessGranted} onLogout={onLogout} />
      <div style={{ marginTop: "60px" }}>{children}</div>
    </div>
  );
}

// ================= Login =================
function Login({ onSuccess }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    const correctPassword = "12345";

    if (password === correctPassword) {
      setError("");
      onSuccess();
      navigate("/");       
    } else {
      setError("Parol noto‘g‘ri ❌");
      setPassword("");
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center vh-100">
      <div className="card p-4 shadow" style={{ maxWidth: "400px", width: "100%" }}>
        <h3 className="text-center mb-4">Saytga kirish</h3>
        <form onSubmit={handleLogin}>
          <input
            type="password"
            className="form-control mb-3"
            placeholder="Parolni kiriting"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <div className="text-danger mb-3">{error}</div>}
          <button type="submit" className="btn btn-primary w-100">Kirish</button>
        </form>
      </div>
    </div>
  );
}

// ================= App =================
function App() {
  const [accessGranted, setAccessGranted] = useState(false);

  // logout funksiyasi
  const handleLogout = () => {
    setAccessGranted(false);
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Login route */}
        <Route
          path="/login"
          element={<Login onSuccess={() => setAccessGranted(true)} />}
        />

        {/* Protected routes */}
        <Route
          path="/"
          element={
            <PrivateRoute accessGranted={accessGranted}>
              <Layout accessGranted={accessGranted} onLogout={handleLogout}>
                <Dokonbir />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/dok-uch"
          element={
            <PrivateRoute accessGranted={accessGranted}>
              <Layout accessGranted={accessGranted} onLogout={handleLogout}>
                <Dokonuch />
              </Layout>
            </PrivateRoute>
          }
        />
          <Route
          path="/dok-tor"
          element={
            <PrivateRoute accessGranted={accessGranted}>
              <Layout accessGranted={accessGranted} onLogout={handleLogout}>
                <Dokontor/>
              </Layout>
            </PrivateRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;