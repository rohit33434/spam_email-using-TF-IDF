import React, { useState } from "react";
import axios from "axios";

function App() {
  const [message, setMessage] = useState("");
  const [prediction, setPrediction] = useState("");
  const [confidence, setConfidence] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePredict = async () => {
    if (!message.trim()) {
      setError("Please type or paste a message to analyze.");
      return;
    }

    setLoading(true);
    setError("");
    setPrediction("");
    setConfidence(null);

    try {
      const res = await axios.post("http://127.0.0.1:5001/predict", { // Changed to 5001
  message: message,
});

      setPrediction(res.data.prediction);
      setConfidence(res.data.confidence);
    } catch (err) {
      setError(
        "Unable to reach the spam detector service. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const showResult = prediction && confidence !== null;
  const isSpam = prediction === "Spam";

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>AI Spam Detector</h1>
        <p style={styles.subtitle}>
          Paste any email or SMS text below and let the model decide whether it
          looks like <strong>Spam</strong> or <strong>Ham</strong>.
        </p>

        <label style={styles.label} htmlFor="message">
          Message to analyze
        </label>
        <textarea
          id="message"
          style={styles.textarea}
          placeholder="Write or paste the message you want to check..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />

        <button
          style={{
            ...styles.button,
            ...(loading ? styles.buttonDisabled : {}),
          }}
          onClick={handlePredict}
          disabled={loading}
        >
          {loading ? "Analyzing..." : "Analyze message"}
        </button>

        {error && <p style={styles.error}>{error}</p>}

        {showResult && (
          <div style={styles.resultBox}>
            <div
              style={{
                ...styles.badge,
                ...(isSpam ? styles.badgeSpam : styles.badgeHam),
              }}
            >
              {prediction}
            </div>
            <p style={styles.confidence}>
              Model confidence:{" "}
              <strong>{(confidence * 100).toFixed(2)}%</strong>
            </p>
            <p style={styles.helperText}>
              Higher confidence means the model is more certain about its
              decision. If the text feels suspicious, treat it carefully even at
              lower confidence.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background:
      "radial-gradient(circle at top left, #e0f7fa, #ffffff 40%), radial-gradient(circle at bottom right, #fce4ec, #ffffff 40%)",
    padding: "20px",
    fontFamily:
      "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', sans-serif",
  },
  card: {
    width: "100%",
    maxWidth: "720px",
    backgroundColor: "white",
    borderRadius: "16px",
    boxShadow:
      "0 18px 45px rgba(19, 38, 81, 0.08), 0 0 0 1px rgba(148, 163, 184, 0.18)",
    padding: "32px 32px 28px",
    boxSizing: "border-box",
  },
  title: {
    margin: 0,
    fontSize: "28px",
    fontWeight: 700,
    color: "#0f172a",
  },
  subtitle: {
    marginTop: "8px",
    marginBottom: "24px",
    fontSize: "14px",
    color: "#6b7280",
    lineHeight: 1.6,
  },
  label: {
    display: "block",
    marginBottom: "8px",
    fontSize: "13px",
    fontWeight: 600,
    letterSpacing: "0.02em",
    textTransform: "uppercase",
    color: "#64748b",
  },
  textarea: {
    width: "100%",
    minHeight: "180px",
    padding: "14px 16px",
    fontSize: "15px",
    lineHeight: 1.5,
    borderRadius: "12px",
    border: "1px solid #e2e8f0",
    outline: "none",
    resize: "vertical",
    boxSizing: "border-box",
    color: "#0f172a",
    backgroundColor: "#f9fafb",
  },
  button: {
    marginTop: "16px",
    padding: "10px 22px",
    fontSize: "15px",
    fontWeight: 600,
    background:
      "linear-gradient(135deg, #4f46e5 0%, #6366f1 50%, #22c55e 100%)",
    color: "white",
    border: "none",
    borderRadius: "999px",
    cursor: "pointer",
    boxShadow: "0 10px 25px rgba(79, 70, 229, 0.35)",
    transition:
      "transform 120ms ease, box-shadow 120ms ease, filter 120ms ease",
  },
  buttonDisabled: {
    cursor: "default",
    filter: "grayscale(0.3)",
    boxShadow: "0 4px 10px rgba(148, 163, 184, 0.3)",
  },
  resultBox: {
    marginTop: "24px",
    padding: "18px 18px 16px",
    borderRadius: "14px",
    backgroundColor: "#f8fafc",
    border: "1px solid #e2e8f0",
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "4px 12px",
    borderRadius: "999px",
    fontSize: "13px",
    fontWeight: 700,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
  },
  badgeSpam: {
    backgroundColor: "rgba(248, 113, 113, 0.12)",
    color: "#b91c1c",
    border: "1px solid rgba(248, 113, 113, 0.5)",
  },
  badgeHam: {
    backgroundColor: "rgba(52, 211, 153, 0.12)",
    color: "#047857",
    border: "1px solid rgba(52, 211, 153, 0.5)",
  },
  confidence: {
    marginTop: "12px",
    marginBottom: "6px",
    fontSize: "14px",
    color: "#111827",
  },
  helperText: {
    margin: 0,
    fontSize: "12px",
    color: "#6b7280",
    lineHeight: 1.5,
  },
  error: {
    marginTop: "12px",
    fontSize: "13px",
    color: "#b91c1c",
  },
};

export default App;