import { useState } from "react";
import { login, register } from "../services/authApi";

const INITIAL_LOGIN = { email: "", password: "" };
const INITIAL_REGISTER = { username: "", email: "", password: "" };

export default function AuthPanel({ currentUser, onAuthSuccess, onLogout }) {
  const [mode, setMode] = useState("login");
  const [loginData, setLoginData] = useState(INITIAL_LOGIN);
  const [registerData, setRegisterData] = useState(INITIAL_REGISTER);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      if (mode === "login") {
        const response = await login(loginData);
        onAuthSuccess(response.data);
        setLoginData(INITIAL_LOGIN);
      } else {
        const response = await register(registerData);
        onAuthSuccess(response.data);
        setRegisterData(INITIAL_REGISTER);
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Request failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (currentUser) {
    return (
      <section className="auth-card">
        <div>
          <p className="auth-label">Signed in as</p>
          <h3>{currentUser.username}</h3>
          <p>{currentUser.email}</p>
        </div>
        <button
          type="button"
          className="ghost-btn"
          onClick={onLogout}
        >
          Logout
        </button>
      </section>
    );
  }

  return (
    <section className="auth-card">
      <div className="auth-mode-switch">
        <button
          type="button"
          className={mode === "login" ? "active" : ""}
          onClick={() => setMode("login")}
        >
          Login
        </button>
        <button
          type="button"
          className={mode === "register" ? "active" : ""}
          onClick={() => setMode("register")}
        >
          Register
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="auth-form"
      >
        {mode === "register" && (
          <input
            type="text"
            placeholder="Username"
            value={registerData.username}
            onChange={(event) =>
              setRegisterData((prev) => ({ ...prev, username: event.target.value }))
            }
            required
          />
        )}

        <input
          type="email"
          placeholder="Email"
          value={mode === "login" ? loginData.email : registerData.email}
          onChange={(event) => {
            const value = event.target.value;
            if (mode === "login") {
              setLoginData((prev) => ({ ...prev, email: value }));
            } else {
              setRegisterData((prev) => ({ ...prev, email: value }));
            }
          }}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={mode === "login" ? loginData.password : registerData.password}
          onChange={(event) => {
            const value = event.target.value;
            if (mode === "login") {
              setLoginData((prev) => ({ ...prev, password: value }));
            } else {
              setRegisterData((prev) => ({ ...prev, password: value }));
            }
          }}
          required
        />

        {error ? <p className="error-text">{error}</p> : null}

        <button
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Please wait..." : mode === "login" ? "Login" : "Create Account"}
        </button>
      </form>
    </section>
  );
}
