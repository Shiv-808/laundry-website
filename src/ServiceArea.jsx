
import { useState } from "react";
import "./ServiceArea.css";

const serviceAreas = {
  "124103": ["Jhajjar", "Khungai"],
  "124104": ["Kablana"],
  "124507": ["Dulhera", "Noona Majra"],
  "124504": ["Chudani"],
  "124105": ["Kheri Jat"],
  "124202": ["Majra"],
};

export default function ServiceArea({ onAvailabilityChange }) {
  const [pincode, setPincode] = useState("");
  const [result, setResult] = useState(null);

  const checkAvailability = () => {
    const cleanPin = pincode.trim();

    if (!/^[0-9]{6}$/.test(cleanPin)) {
      setResult({
        available: false,
        message: "Please enter a valid 6-digit PIN Code.",
      });
      onAvailabilityChange(false, "");
      return;
    }

    const areas = serviceAreas[cleanPin];

    if (areas) {
      setResult({
        available: true,
        message: `Great! Service available in ${areas.join(" / ")}.`,
      });
      onAvailabilityChange(true, cleanPin);
    } else {
      setResult({
        available: false,
        message: "Sorry! Service is not available in this area yet.",
      });
      onAvailabilityChange(false, "");
    }
  };

  return (
    <div className="service-area-box">
      <h2>📍 Check Service Availability</h2>
      <p>Enter your 6-digit PIN Code to check our laundry service.</p>

      <div className="service-area-input">
        <input
          type="text"
          inputMode="numeric"
          maxLength="6"
          placeholder="Enter PIN Code"
          value={pincode}
          onChange={(e) => {
            setPincode(e.target.value.replace(/\D/g, ""));
            setResult(null);
            onAvailabilityChange(false, "");
          }}
        />

        <button type="button" onClick={checkAvailability}>
          Check Availability
        </button>
      </div>

      {result && (
        <p
          className={
            result.available
              ? "service-available"
              : "service-unavailable"
          }
        >
          {result.message}
        </p>
      )}
    </div>
  );
}
