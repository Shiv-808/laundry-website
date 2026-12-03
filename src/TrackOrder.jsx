
import { useState } from "react";
import { supabase } from "./supabase";
import "./TrackOrder.css";

function TrackOrder() {
  // Customer Order ID enter karega
  const [orderId, setOrderId] = useState("");

  // Booking ke samay wala phone number
  const [phone, setPhone] = useState("");

  // Order details database se milne par yahan store hongi
  const [booking, setBooking] = useState(null);

  // Loading indicator
  const [loading, setLoading] = useState(false);

  // Error message
  const [error, setError] = useState("");

  // Order search karne ka function
  const handleTrackOrder = async (e) => {
    e.preventDefault();

    setError("");
    setBooking(null);

    // Inputs validate karo
    if (!orderId.trim() || !phone.trim()) {
      setError("Order ID aur phone number dono enter karein.");
      return;
    }

    setLoading(true);

    // Phone number ko clean karo
    const cleanPhone = phone.replace(/\D/g, "").slice(-10);

    // Secure tracking function call
const { data, error: dbError } = await supabase.rpc(
  "track_booking",
  {
    p_order_id: Number(orderId),
    p_phone: cleanPhone,
  }
);

// Function table result array return karta hai
const matchedBooking = data?.[0] || null;

    if (dbError) {
  console.error("Tracking error:", dbError.message);
  setError("Order check nahi ho paaya. Please dobara try karein.");
} else if (!matchedBooking) {
  setError("Order nahi mila. Order ID aur phone number check karein.");
} else {
  setBooking(matchedBooking);
}
    setLoading(false);
  };

  // Order status ki timeline
  const statuses = [
    "Pending",
    "Accepted",
    "Picked Up",
    "Washing",
    "Ready",
    "Out for Delivery",
    "Delivered",
  ];

  // Cancelled order alag handle karenge
  const isCancelled = booking?.status === "Cancelled";

  // Current status ka index
  const currentStatusIndex = statuses.indexOf(booking?.status);

  return (
    <div className="tracking-page">
      <div className="tracking-card">
        <h1>🔍 Track Your Laundry</h1>

        <p className="tracking-subtitle">
          Apna Order ID aur booking phone number enter karke
          order status check karein.
        </p>

        {/* Tracking form */}
        <form onSubmit={handleTrackOrder} className="tracking-form">

          <label>Order ID</label>
          <input
            type="number"
            placeholder="Example: 1"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            required
          />

          <label>Booking Phone Number</label>
          <input
            type="tel"
            placeholder="10 digit mobile number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Checking..." : "Track My Order"}
          </button>
        </form>

        {/* Error message */}
        {error && (
          <div className="tracking-error">
            {error}
          </div>
        )}

        {/* Booking milne par order details */}
        {booking && (
          <div className="tracking-result">

            <h2>Order #{booking.id}</h2>

            <p>
              <strong>Customer:</strong> {booking.customer_name}
            </p>

            <p>
              <strong>Service:</strong> {booking.service}
            </p>

            <p>
              <strong>Pickup Date:</strong> {booking.pickup_date}
            </p>

            <div className="current-status">
              <strong>Current Status:</strong>
              <span>{booking.status}</span>
            </div>

            {/* Cancelled order */}
            {isCancelled ? (
              <div className="cancelled-message">
                This order has been cancelled.
              </div>
            ) : (
              /* Progress timeline */
              <div className="tracking-timeline">
                {statuses.map((status, index) => {
                  const completed = currentStatusIndex >= index;

                  return (
                    <div
                      key={status}
                      className={`timeline-item ${
                        completed ? "completed" : ""
                      }`}
                    >
                      <div className="timeline-dot">
                        {completed ? "✓" : ""}
                      </div>

                      <div className="timeline-label">
                        {status}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          </div>
        )}
      </div>
    </div>
  );
}

export default TrackOrder;
