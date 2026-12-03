import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import "./Admin.css";

function Admin() {
  // Login form ke inputs
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Login user ki information
  const [user, setUser] = useState(null);

  // Database ki bookings
  const [bookings, setBookings] = useState([]);

  // Selected booking ki full details
const [selectedBooking, setSelectedBooking] = useState(null);

  // Loading indicator
  const [loading, setLoading] = useState(true);

  // Error message
  const [error, setError] = useState("");

    // Search box mein text
  const [searchTerm, setSearchTerm] = useState("");

  // Status filter
  const [statusFilter, setStatusFilter] = useState("All");

  // Pickup date filter
  const [dateFilter, setDateFilter] = useState("");

  // Login karne ka function
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    // Supabase authentication se login
    const { data, error } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    // Agar login fail ho
    if (error) {
      setError("Email ya password galat hai.");
      return;
    }

    // Logged-in user save karna
    setUser(data.user);
  };

  // Logout function
  const handleLogout = async () => {
    await supabase.auth.signOut();

    // User ko logout ke baad login screen dikhana
    setUser(null);
    setBookings([]);
  };

  // Database se bookings fetch karna
  const fetchBookings = async () => {
    setLoading(true);
      setError("");

    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error.message);
      setError("Bookings load nahi ho paayi.");
    } else {
      setBookings(data || []);
    }

    setLoading(false);
  };

  // 🔎 Orders ko Search, Status aur Date ke basis par filter karna
const filteredBookings = bookings.filter((booking) => {
  const search = searchTerm.toLowerCase();

  const matchesSearch =
  (booking.customer_name || "").toLowerCase().includes(search) ||
  (booking.phone || "").includes(search) ||
  String(booking.id).includes(search) ||
  String(booking.pincode || "").includes(search);

  const matchesStatus =
    statusFilter === "All" || booking.status === statusFilter;

  const matchesDate =
    dateFilter === "" || booking.pickup_date === dateFilter;

  return matchesSearch && matchesStatus && matchesDate;
});

// 👇 Iske neeche pehle se tumhara function hona chahiye



  // Booking ka status update karna
  const updateStatus = async (bookingId, newStatus) => {
    const { error } = await supabase
      .from("bookings")
      .update({ status: newStatus })
      .eq("id", bookingId);

    if (error) {
      alert("Status update nahi hua.");
      return;
    }

    // Update hone ke baad latest data load karna
    fetchBookings();
  };

  // Order ka price edit karne ke liye function
const editAmount = async (booking) => {
  // Admin se naya amount poochhna
  const newAmount = prompt(
    `Enter amount for Order #${booking.id}`,
    booking.total_amount || 0
  );

  // Agar Cancel dabaya toh kuch nahi karenge
  if (newAmount === null) return;

  // Input ko number mein convert karna
  const amount = Number(newAmount);

  // Amount validate karna
  if (
    newAmount.trim() === "" ||
    !Number.isFinite(amount) ||
    amount < 0
  ) {
    alert("Please enter a valid amount.");
    return;
  }

  // Supabase database mein amount update karna
  const { error } = await supabase
    .from("bookings")
    .update({ total_amount: amount })
    .eq("id", booking.id);

  if (error) {
    alert("Amount update nahi hua.");
    console.error(error.message);
    return;
  }

  // Updated orders dobara load karna
  await fetchBookings();

  alert("Order amount successfully updated!");
};


// Bookings ko CSV file mein download karna
const exportBookings = () => {
  if (filteredBookings.length === 0) {
    alert("Export karne ke liye koi booking nahi hai.");
    return;
  }

  const headers = [
    "Order ID",
    "Customer Name",
    "Phone",
    "Address",
    "PIN Code",
    "Service",
    "Pickup Date",
    "Status",
    "Total Amount",
    "Notes",
    "Booking Date"
  ];

  const rows = filteredBookings.map((booking) => [
    booking.id,
    booking.customer_name,
    booking.phone,
    booking.address,
    booking.pincode || "",
    booking.service,
    booking.pickup_date,
    booking.status,
    booking.total_amount,
    booking.notes,
    booking.created_at
    
  ]);

  const csvContent = [headers, ...rows]
    .map((row) =>
      row.map((value) =>
        `"${String(value ?? "").replace(/"/g, '""')}"`
      ).join(",")
    )
    .join("\n");

  const blob = new Blob(
    ["\uFEFF" + csvContent],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "Laundry-Bookings.csv";

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
};

  // Page open hone par login session check karna
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    // Login / logout changes listen karna
    const { data: listener } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null);
      });

    // Component close hone par listener remove karna
    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // Login ke baad bookings load karna
  useEffect(() => {
    if (user) {
      fetchBookings();
    }
  }, [user]);

  // Dashboard statistics calculate karna
  const totalOrders = bookings.length;

  const pendingOrders = bookings.filter(
    (b) => b.status === "Pending"
  ).length;

  const deliveredOrders = bookings.filter(
    (b) => b.status === "Delivered"
  ).length;

  const revenue = bookings.reduce(
    (sum, b) => sum + Number(b.total_amount || 0),
    0
  );

  // Loading screen
  if (loading) {
    return <div className="admin-loading">Loading...</div>;
  }

  // Login screen: agar user login nahi hai
  if (!user) {
    return (
      <div className="admin-login-page">
        <form className="admin-login" onSubmit={handleLogin}>
          <h1>🧺 Laundry Admin</h1>
          <p>Login to manage your laundry business</p>

          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Admin email"
            required
          />

          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin password"
            required
          />

          {error && <p className="admin-error">{error}</p>}

          <button type="submit">Login</button>
        </form>
      </div>
    );
  }

  // Admin dashboard: login ke baad
  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <h1>🧺 Laundry Dashboard</h1>

        <button onClick={handleLogout}>
          Logout
        </button>
      </header>

      <h2>Business Overview</h2>

      {/* Dashboard statistics */}
      <div className="admin-stats">
        <div className="stat-card">
          <p>Total Orders</p>
          <h2>{totalOrders}</h2>
        </div>

        <div className="stat-card">
          <p>Pending</p>
          <h2>{pendingOrders}</h2>
        </div>

        <div className="stat-card">
          <p>Delivered</p>
          <h2>{deliveredOrders}</h2>
        </div>

        <div className="stat-card">
          <p>Total Revenue</p>
          <h2>₹{revenue}</h2>
        </div>
      </div>

      {/* Booking management */}
      <section className="orders-section">
        <h2>Customer Bookings</h2>
        {/* Search by name, phone number or order ID */}
        {error && (
  <p className="admin-error">
    {error}
  </p>
)}
<div className="order-filters">

  <input
    type="text"
    placeholder="Search name, phone, Order ID or PIN Code..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
  />

  {/* Status dropdown filter */}
  <select
    value={statusFilter}
    onChange={(e) => setStatusFilter(e.target.value)}
  >
    <option value="All">All Status</option>
    <option value="Pending">Pending</option>
    <option value="Accepted">Accepted</option>
    <option value="Picked Up">Picked Up</option>
    <option value="Washing">Washing</option>
    <option value="Ready">Ready</option>
    <option value="Out for Delivery">Out for Delivery</option>
    <option value="Delivered">Delivered</option>
    <option value="Cancelled">Cancelled</option>
  </select>

  {/* Filter by pickup date */}
  <input
    type="date"
    value={dateFilter}
    onChange={(e) => setDateFilter(e.target.value)}
  />

  {/* Clear all filters */}
  <button
    onClick={() => {
      setSearchTerm("");
      setStatusFilter("All");
      setDateFilter("");
    }}
  >
    Clear Filters
  </button>
</div>

{/* Filtered booking count */}
<p>
  Showing {filteredBookings.length} orders
</p>

        <button onClick={fetchBookings}>
          Refresh Orders
        </button>

        <button
  className="export-bookings-btn"
  onClick={exportBookings}
>
    📥 Export Bookings (Excel)
</button>

        {loading ? (
          <p>Loading bookings...</p>
        ) : filteredBookings.length === 0 ? (
  <p>No matching orders found.</p>
) : (
          <div className="orders-list">
            {filteredBookings.map((booking) => (
              <div className="order-card" key={booking.id}>
                <h3>Order #{booking.id}</h3>

                <button
  className="view-details-btn"
  onClick={() => setSelectedBooking(booking)}
>
  👁️ View Full Details
</button>

                <p>
                  <strong>Name:</strong> {booking.customer_name}
                </p>

                <p>
                  <strong>Phone:</strong> {booking.phone}
                </p>
                {/* Customer ko direct call karne ka button */}
<a
  className="order-action call-btn"
  href={`tel:${booking.phone}`}
>
  📞 Call Customer
</a>

{/* Customer ko WhatsApp message karna */}
<a
  className="order-action whatsapp-btn"
  href={`https://wa.me/91${booking.phone.replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(
    `Hello ${booking.customer_name}, your laundry order #${booking.id} status is ${booking.status}. Thank you for choosing our laundry service!`
  )}`}
  target="_blank"
  rel="noreferrer"
>
  💬 WhatsApp Customer
</a>

                <p>
                  <strong>Service:</strong> {booking.service}
                </p>

                <p>
                  <strong>Pickup:</strong> {booking.pickup_date}
                </p>

                <p>
                  <strong>Address:</strong> {booking.address}
                </p>

                <p>
                  <strong>Amount:</strong> ₹{booking.total_amount}
                </p>
                {/* Admin bill amount edit karne ke liye */}
<button
  className="edit-amount-btn"
  onClick={() => editAmount(booking)}
>
  ✏️ Edit Amount
</button>

                {/* Order status change dropdown */}
                <label>Order Status</label>

                <select
                  value={booking.status}
                  onChange={(e) =>
                    updateStatus(booking.id, e.target.value)
                  }
                >
                  <option>Pending</option>
                  <option>Accepted</option>
                  <option>Picked Up</option>
                  <option>Washing</option>
                  <option>Ready</option>
                  <option>Out for Delivery</option>
                  <option>Delivered</option>
                  <option>Cancelled</option>
                </select>
                <button
  className="cancel-order-btn"
  onClick={() => {
    const confirmCancel = window.confirm(
      `Kya aap Order #${booking.id} cancel karna chahte hain?`
    );

    if (confirmCancel) {
      updateStatus(booking.id, "Cancelled");
    }
  }}
  disabled={booking.status === "Cancelled"}
>
  {booking.status === "Cancelled"
    ? "❌ Order Cancelled"
    : "🚫 Cancel Order"}
</button>
              </div>
            ))}
          </div>
        )}
      </section>
            {/* Booking Details Popup */}
      {selectedBooking && (
        <div className="details-overlay">
          <div className="details-popup">
            <button
              className="close-details"
              onClick={() => setSelectedBooking(null)}
            >
              ✖
            </button>

            <h2>📋 Booking Details</h2>

            <p><strong>Order ID:</strong> #{selectedBooking.id}</p>
            <p><strong>Customer Name:</strong> {selectedBooking.customer_name}</p>
            <p><strong>Phone:</strong> {selectedBooking.phone}</p>
            <p><strong>Address:</strong> {selectedBooking.address}</p>
            <p>
  <strong>PIN Code:</strong> {selectedBooking.pincode || "Not Available"}
</p>
            <p><strong>Service:</strong> {selectedBooking.service}</p>
            <p><strong>Pickup Date:</strong> {selectedBooking.pickup_date}</p>
            <p><strong>Status:</strong> {selectedBooking.status}</p>
            <p><strong>Total Amount:</strong> ₹{selectedBooking.total_amount}</p>
            <p><strong>Notes:</strong> {selectedBooking.notes || "No notes added"}</p>
            <p>
              <strong>Booking Created:</strong>{" "}
              {selectedBooking.created_at
                ? new Date(selectedBooking.created_at).toLocaleString()
                : "Not available"}
            </p>
            <p>
  <strong>PIN Code:</strong> {selectedBooking.pincode || "Not Available"}
</p>

            <button
              className="close-details-btn"
              onClick={() => setSelectedBooking(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Admin;

