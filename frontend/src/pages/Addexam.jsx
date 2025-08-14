import React, { useState, useRef, useEffect } from "react";
import Tesseract from "tesseract.js";
import axios from "axios";
import * as faceapi from "face-api.js";
import { useNavigate } from "react-router-dom"; // ✅ import navigate

const Addexam = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const navigate = useNavigate(); // ✅ create navigate function

  const [studentName, setStudentName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [subjectName, setSubjectName] = useState("");
  const [marks, setMarks] = useState("");
  const [loading, setLoading] = useState(false);
  const [ocrText, setOcrText] = useState("");
  const [faceDetected, setFaceDetected] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [facingMode, setFacingMode] = useState("user");

  useEffect(() => {
    const loadModels = async () => {
      await faceapi.nets.tinyFaceDetector.loadFromUri("/models");
      setModelsLoaded(true);
    };
    loadModels();
  }, []);

  const startCamera = async (mode = facingMode) => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720, facingMode: mode },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setFacingMode(mode);
    } catch (err) {
      console.error("Camera error:", err);
      alert("Unable to access camera. Please allow camera permissions.");
    }
  };

  const captureAndOCR = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    if (videoRef.current.readyState < 2) {
      alert("Video not ready. Try again.");
      return;
    }

    setLoading(true);

    const ctx = canvasRef.current.getContext("2d");
    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    ctx.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);

    if (modelsLoaded) {
      const detections = await faceapi.detectAllFaces(canvasRef.current, new faceapi.TinyFaceDetectorOptions());
      if (detections.length > 0) {
        setFaceDetected(true);
        setLoading(false);
        alert("Waji/Face la arkay! Fadlan waraaqda keliya sawir.");
        return;
      } else {
        setFaceDetected(false);
      }
    }

    const blob = await new Promise(resolve => canvasRef.current.toBlob(resolve, "image/jpeg", 0.95));
    try {
      const result = await Tesseract.recognize(blob, "eng", { logger: m => console.log(m) });
      const filteredText = result.data.text.split("\n").map(l => l.trim()).filter(l => l.length > 2).join("\n");
      setOcrText(filteredText);

      const lines = filteredText.split("\n").filter(Boolean);

      const nameGuess = lines.reduce(
        (longest, current) =>
          current.replace(/\d/g, "").length > longest.replace(/\d/g, "").length ? current : longest,
        ""
      );
      if (nameGuess) setStudentName(nameGuess);

      const idMatch = filteredText.match(/\b\d{4,}\b/);
      if (idMatch) setStudentId(idMatch[0]);

      const marksMatch = filteredText.match(/\b\d{1,3}\b/g);
      if (marksMatch) setMarks(marksMatch[marksMatch.length - 1] || "");

      const subjectGuess = lines.find(l => l !== nameGuess && !/\d/.test(l));
      if (subjectGuess) setSubjectName(subjectGuess);

    } catch (err) {
      console.error("OCR Error:", err);
      alert("OCR failed. Make sure the document is clear and well-lit.");
    } finally {
      setLoading(false);
    }
  };

  const saveRecord = async () => {
    if (!studentName || !studentId || !subjectName || !marks) {
      return alert("Fadlan buuxi dhammaan xogta kahor intaadan keydin.");
    }
    try {
      await axios.post("/teacher", { studentName, studentId, subjectName, marks });

      

      // ✅ Redirect to Home and pass data
      navigate("/", {
        state: { studentName, studentId, subjectName, marks }
      });

    } catch (err) {
      console.error("Save error:", err);
      alert("Keydinta xogta way fashilantay. Hubi xiriirkaaga.");
    }
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
    };
  }, []);

  return (
    <div className="p-6 bg-gray-100 min-h-screen flex flex-col items-center">
      <h1 className="text-2xl font-bold mb-6 text-center text-blue-600">Document Scanner</h1>

      <div className="flex flex-col items-center mb-6 w-full max-w-2xl">
        <div className="relative w-full border-4 border-blue-500 rounded-lg overflow-hidden shadow-xl bg-black">
          <video ref={videoRef} autoPlay playsInline muted className="w-full h-auto object-cover" />
          <canvas ref={canvasRef} className="hidden"></canvas>
        </div>

        {faceDetected && (
          <div className="mt-2 p-2 bg-red-100 text-red-800 rounded">
            ⚠️ Waji/Face la arkay! Fadlan waraaqda keliya sawir.
          </div>
        )}

        <div className="flex gap-3 mt-3">
          <button onClick={() => startCamera("user")} className="bg-green-500 px-4 py-2 text-white rounded shadow hover:bg-green-600 transition">
            Front Camera
          </button>
          <button onClick={() => startCamera("environment")} className="bg-yellow-500 px-4 py-2 text-white rounded shadow hover:bg-yellow-600 transition">
            Back Camera
          </button>
          <button
            onClick={captureAndOCR}
            disabled={loading}
            className={`px-4 py-2 rounded shadow text-white ${loading ? "bg-gray-400 cursor-not-allowed" : "bg-blue-500 hover:bg-blue-600"}`}
          >
            {loading ? "Processing..." : "Scan Document"}
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded shadow w-full max-w-lg space-y-3">
        <input type="text" placeholder="Student Name" value={studentName} onChange={e => setStudentName(e.target.value)} className="border p-2 w-full rounded" />
        <input type="text" placeholder="Student ID" value={studentId} onChange={e => setStudentId(e.target.value)} className="border p-2 w-full rounded" />
        <input type="text" placeholder="Subject Name" value={subjectName} onChange={e => setSubjectName(e.target.value)} className="border p-2 w-full rounded" />
        <input type="text" placeholder="Marks" value={marks} onChange={e => setMarks(e.target.value)} className="border p-2 w-full rounded" />
        <button onClick={saveRecord} className="bg-purple-600 text-white px-4 py-2 rounded w-full shadow hover:bg-purple-700 transition mt-4">
          Save to Database
        </button>
      </div>

      {ocrText && (
        <div className="mt-6 bg-white p-4 rounded shadow w-full max-w-lg">
          <h3 className="font-bold mb-2">Scanned Text</h3>
          <pre className="text-sm whitespace-pre-wrap bg-gray-50 p-2 rounded">{ocrText}</pre>
        </div>
      )}
    </div>
  );
};

export default Addexam;
