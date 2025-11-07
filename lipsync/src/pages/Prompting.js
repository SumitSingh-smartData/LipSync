import React, { useState } from "react";
import axios from "axios";

const VideoPromptPage = () => {
  const [videoFile, setVideoFile] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [voice, setVoice] = useState("female");
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith("video/")) {
      setVideoFile(file);
      setVideoPreview(URL.createObjectURL(file));
    } else {
      alert("Please upload a valid video file.");
    }
  };

  const handleVoiceChange = (e) => setVoice(e.target.value);

  const handleGenerate = async () => {
    if (!videoFile || !prompt) {
      alert("Please upload a video and enter a prompt.");
      return;
    }

    setLoading(true);
    setGeneratedVideoUrl(null);

    const formData = new FormData();
    formData.append("video", videoFile);
    formData.append("prompt", prompt);
    formData.append("voice", voice);

    try {
      const res = await axios.post("http://localhost:8000/generate", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        responseType: "json",
      });

      setGeneratedVideoUrl(res.data.output_video_url);
    } catch (err) {
      console.error("Error generating video:", err);
      alert("Error generating video");
    }
    setLoading(false);
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h1 style={styles.title}>AI LipSync Video Generator</h1>
        <p style={styles.subtitle}>Upload a video, enter your prompt, and choose a voice!</p>

        <div style={styles.mainContent}>
          {/* LEFT SIDE - Controls */}
          <div style={styles.leftPanel}>
            <label htmlFor="video-upload" style={styles.uploadLabel}>
              📁 Choose Video
            </label>
            <input
              id="video-upload"
              type="file"
              accept="video/*"
              onChange={handleVideoChange}
              style={{ display: "none" }}
            />

            <textarea
              placeholder="Enter your prompt here..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              style={styles.textArea}
              spellCheck="false"
            />

            <div style={styles.voiceContainer}>
              <label htmlFor="voice-select" style={styles.voiceLabel}>
                🗣️ Voice:
              </label>
              <select
                id="voice-select"
                value={voice}
                onChange={handleVoiceChange}
                style={styles.voiceSelect}
              >
                <option value="female">Female</option>
                <option value="male">Male</option>
              </select>
            </div>

            <button
              onClick={handleGenerate}
              style={loading ? styles.buttonDisabled : styles.button}
              disabled={loading}
            >
              {loading ? "⏳ Generating..." : "🚀 Generate Video"}
            </button>
          </div>

          {/* RIGHT SIDE - Preview / Result */}
          <div style={styles.rightPanel}>
            <div style={styles.videoPreviewContainer}>
              {generatedVideoUrl ? (
                <video
                  controls
                  width="100%"
                  src={`http://localhost:8000${generatedVideoUrl}`}
                  style={styles.video}
                />
              ) : videoPreview ? (
                <video width="100%" controls src={videoPreview} style={styles.video} />
              ) : (
                <div style={styles.videoPlaceholder}>Video Preview</div>
              )}
            </div>

            {generatedVideoUrl && (
              <a
                href={`http://localhost:8000${generatedVideoUrl}`}
                download="generated_video.mp4"
                style={styles.downloadButton}
              >
                ⬇️ Download Video
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// 🎨 STYLES
const styles = {
  // Full-screen black background
  page: {
    backgroundColor: "#000",
    width: "100vw",
    height: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  container: {
    width: "90%",
    maxWidth: "1200px",
    padding: "2rem",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    backgroundColor: "#121212",
    borderRadius: "12px",
    boxShadow: "0 8px 20px rgba(0, 0, 0, 0.8)",
    color: "#e0e0e0",
  },
  title: {
    textAlign: "center",
    fontSize: "1.8rem",
    marginBottom: "0.25rem",
    color: "#81d4fa",
    textShadow: "0 0 8px #81d4fa",
  },
  subtitle: {
    textAlign: "center",
    fontSize: "1rem",
    color: "#90caf9",
    marginBottom: "1.5rem",
    fontWeight: "500",
  },
  mainContent: {
    display: "flex",
    gap: "2rem",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  leftPanel: {
    flex: 1,
    backgroundColor: "#1e1e1e",
    padding: "1.5rem",
    borderRadius: "12px",
    boxShadow: "0 4px 15px rgba(0, 0, 0, 0.9)",
    display: "flex",
    flexDirection: "column",
    gap: "1.25rem",
  },
  rightPanel: {
    flex: 1,
    backgroundColor: "#1e1e1e",
    padding: "1.5rem",
    borderRadius: "12px",
    boxShadow: "0 4px 15px rgba(0, 0, 0, 0.9)",
    textAlign: "center",
  },
  videoPreviewContainer: {
    width: "100%",
    height: "300px",
    backgroundColor: "#272727",
    borderRadius: "10px",
    marginBottom: "1rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    boxShadow: "inset 0 0 8px #000000",
  },
  videoPlaceholder: {
    color: "#757575",
    fontSize: "1rem",
    fontStyle: "italic",
  },
  video: {
    borderRadius: "10px",
    boxShadow: "0 0 10px #64b5f6",
  },
  uploadLabel: {
    display: "block",
    backgroundColor: "#0288d1",
    color: "white",
    padding: "0.7rem 1.2rem",
    borderRadius: "8px",
    cursor: "pointer",
    textAlign: "center",
    fontWeight: "600",
    boxShadow: "0 0 15px #0288d1",
    transition: "background-color 0.3s ease, box-shadow 0.3s ease",
  },
  textArea: {
    width: "93%",
    height: "110px",
    padding: "1rem",
    fontSize: "1.1rem",
    borderRadius: "8px",
    border: "1px solid #424242",
    backgroundColor: "#181818",
    color: "#e0e0e0",
    resize: "none",
    boxShadow: "inset 0 0 6px #000000",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  },
  voiceContainer: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
  },
  voiceLabel: {
    fontSize: "1.1rem",
    fontWeight: "600",
    color: "#81d4fa",
  },
  voiceSelect: {
    padding: "0.6rem",
    fontSize: "1rem",
    borderRadius: "6px",
    border: "1px solid #424242",
    backgroundColor: "#121212",
    color: "#e0e0e0",
    cursor: "pointer",
    boxShadow: "0 0 6px #0288d1",
  },
  button: {
    backgroundColor: "#00acc1",
    color: "#e0f7fa",
    padding: "0.85rem 1.8rem",
    border: "none",
    borderRadius: "10px",
    fontSize: "1.2rem",
    fontWeight: "700",
    cursor: "pointer",
    width: "100%",
    boxShadow: "0 0 20px #00acc1",
    transition: "background-color 0.3s ease, box-shadow 0.3s ease",
  },
  buttonDisabled: {
    backgroundColor: "#006064",
    color: "#80deea",
    padding: "0.85rem 1.8rem",
    border: "none",
    borderRadius: "10px",
    fontSize: "1.2rem",
    fontWeight: "700",
    cursor: "not-allowed",
    width: "100%",
  },
  downloadButton: {
    display: "inline-block",
    marginTop: "1rem",
    padding: "0.65rem 1.5rem",
    backgroundColor: "#0288d1",
    color: "white",
    borderRadius: "8px",
    textDecoration: "none",
    fontSize: "1.1rem",
    fontWeight: "600",
    boxShadow: "0 0 15px #0288d1",
    transition: "background-color 0.3s ease, box-shadow 0.3s ease",
    cursor: "pointer",
  },
};

export default VideoPromptPage;
