import { useState } from "react";
import "./App.css";
import { supabase } from "./supabase";
import ServiceArea from "./ServiceArea";

function App() {
  const [serviceAvailable, setServiceAvailable] = useState(false);
  const [pincode, setPincode] = useState("");
  // Booking form ke data ko store karne ke liye
  const [form, setForm] = useState({
    name: "",
    phone: "",
    service: "Wash & Fold",
    date: "",
    address: "",
  });
  const [successBooking, setSuccessBooking] = useState(null);

  // Form mein user jo bhi type kare, use update karna
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Booking submit hone par ye function chalega
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Purani confirmation clear karo
    setSuccessBooking(null);

    // Supabase secure function call
    const { data, error } = await supabase.rpc(
      "create_booking",
      {
        p_customer_name: form.name,
        p_phone: form.phone,
        p_address: form.address,
        p_service: form.service,
        p_pickup_date: form.date,
        p_pincode: pincode,
      }
    );

    // Agar booking save nahi hui
    if (error) {
      console.error("Booking error:", error.message);
      alert("Booking save nahi hui. Please dobara try karein.");
      return;
    }

    // Database se mila Order ID
    const orderId = data;

    // Confirmation ke liye details store karo
    setSuccessBooking({
      id: orderId,
      name: form.name,
      phone: form.phone,
      service: form.service,
      date: form.date,
      address: form.address,
      pincode: pincode,
    });

    // Booking successfully save ho gayi
    alert("Booking successfully saved! WhatsApp is opening.");

    // Apna WhatsApp number
    const whatsappNumber = "919771413336";

    // WhatsApp message
    const message = `Hello WashHub Laundry!

Order ID: #${orderId}
Name: ${form.name}
Phone: ${form.phone}
Service: ${form.service}
Pickup Date: ${form.date}
Address: ${form.address}
PIN Code: ${pincode}

I want to book laundry pickup.`;

    // WhatsApp link banana
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

    // WhatsApp open karna
    window.open(url, "_blank");

    // Form reset (Default service wapas "Wash & Fold" rakhi hai)
    setForm({
      name: "",
      phone: "",
      service: "Wash & Fold",
      date: "",
      address: "",
    });
  };

  return (
    <div>
      {/* Navigation bar */}
      <nav className="navbar">
        <a href="#" className="logo">
          🧺 WashHub
        </a>

        <div className="nav-links">
          <a href="#services">Services</a>
          <a href="#pricing">Pricing</a>
          <a href="#booking">Book Pickup</a>

          {/*tracking button*/}
          <a href="/track" className="track-order-link">
            🔍 Track My Order
          </a>
        </div>
      </nav>

      {/* Hero section: website ka main introductory section */}
      <section className="hero">
        <div className="hero-text">
          <p className="tagline">YOUR LOCAL LAUNDRY PARTNER</p>

          <h1>
            Laundry made easy.
            <br />
            <span>Freshness delivered.</span>
          </h1>

          <p className="description">
            We wash, dry and fold your clothes with care.
            Enjoy convenient doorstep pickup and delivery.
          </p>

          <a href="#booking" className="btn">
            Book a Pickup →
          </a>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?auto=format&fit=crop&w=900&q=80"
            alt="Fresh laundry"
          />
        </div>
      </section>

      {/* Services section */}
      <section className="section" id="services">
        <h2>Our Services</h2>
        <p className="section-subtitle">
          Everything your clothes need
        </p>

        <div className="cards">
          <div className="card">
            <div className="service-icon">🫧</div>
            <h3>Wash & Fold</h3>
            <p>
              Everyday clothes washed, dried and neatly folded.
            </p>
          </div>

          <div className="card">
            <div className="service-icon">👔</div>
            <h3>Ironing</h3>
            <p>
              Crisp and wrinkle-free clothes ready to wear.
            </p>
          </div>

          <div className="card">
            <div className="service-icon">✨</div>
            <h3>Dry Cleaning</h3>
            <p>
              Special care for delicate and premium garments.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing section */}
      <section className="section pricing" id="pricing">
        <h2>Simple & Transparent Pricing</h2>
        <p className="section-subtitle">
          No hidden charges
        </p>

        <div className="cards">
          <div className="price-card">
            <h3>Wash & Fold</h3>
            <h2>₹79/kg</h2>
            <p>Wash, dry & fold</p>
          </div>

          <div className="price-card featured">
            <h3>Wash & Iron</h3>
            <h2>₹99/kg</h2>
            <p>Clean & neatly ironed</p>
          </div>

          <div className="price-card">
            <h3>Iron Only</h3>
            <h2>₹10/item</h2>
            <p>Professional ironing</p>
          </div>
        </div>
      </section>

      {/* Booking section */}
      <section className="section booking" id="booking">
        <h2>Book Your Pickup</h2>
        <p className="section-subtitle">
          Fill in the details to book your laundry
        </p>
        <ServiceArea
  onAvailabilityChange={(available, pin) => {
    setServiceAvailable(available);
    setPincode(available ? pin : "");
  }}
/>
        {serviceAvailable ? (
        <form onSubmit={handleSubmit} className="booking-form">
          {/* Customer name */}
          <label>Your Name</label>
          <input
            type="text"
            name="name"
            placeholder="Enter your name"
            value={form.name}
            onChange={handleChange}
            required
          />

          {/* Phone number */}
          <label>Phone Number</label>
          <input
            type="tel"
            name="phone"
            placeholder="Enter your phone number"
            value={form.phone}
            onChange={handleChange}
            required
          />

          {/* Service selection */}
          <label>Select Service</label>
          <select
            name="service"
            value={form.service}
            onChange={handleChange}
          >
            <option value="Wash & Fold">Wash & Fold</option>
            <option value="Wash & Iron">Wash & Iron</option>
            <option value="Iron Only">Iron Only</option>
            <option value="Dry Cleaning">Dry Cleaning</option>
          </select>

          {/* Pickup date */}
          <label>Pickup Date</label>
          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            required
          />

          {/* Customer address */}
          <label>Pickup Address</label>
          <textarea
            name="address"
            placeholder="Enter your complete address"
            value={form.address}
            onChange={handleChange}
            required
          />

          {/* Submit button */}
          <button type="submit" className="btn submit-btn">
            Book Now
          </button>
                  </form>
        ) : (
          <p className="check-first-message">
            Please check your PIN Code before booking.
          </p>
        )}
        

        {/* Booking successful confirmation */}
        {successBooking && (
          <div className="booking-success">
            <h2>🎉 Booking Successful!</h2>
            <p>Your laundry pickup has been booked successfully.</p>

            <div className="success-order-id">
              <span>Your Order ID</span>
              <h1>#{successBooking.id}</h1>
              <p>Is Order ID ko tracking ke liye save kar lein.</p>
            </div>

            <div className="success-details">
              <p>
                <strong>Name:</strong> {successBooking.name}
              </p>
              <p>
                <strong>Service:</strong> {successBooking.service}
              </p>
              <p>
                <strong>Pickup Date:</strong> {successBooking.date}
              </p>
              <p>
                <strong>Phone:</strong> {successBooking.phone}

                <p>
  <strong>PIN Code:</strong> {successBooking.pincode}
</p>
              </p>
            </div>

            <a href="/track" className="success-track-button">
              🔍 Track My Order
            </a>

            <a
              href={`https://wa.me/91${successBooking.phone.replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(
                `Hello! My laundry booking is confirmed.\nOrder ID: #${successBooking.id}\nName: ${successBooking.name}\nService: ${successBooking.service}\nPickup Date: ${successBooking.date}
                PIN Code: ${successBooking.pincode}
                \nPhone: ${successBooking.phone}`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="success-whatsapp-button"
            >
              💬 Send Booking Details on WhatsApp
            </a>
          </div>
        )}
      </section>

      {/* Footer */}
      <footer>
        <h3>🧺 WashHub </h3>
        <h5>Dry Cleaners & Laundry</h5>
        <p>Fresh clothes. Happy customers.</p>
        <p>Pickup & Delivery available in your area.</p>

        <p className="copyright">
          © 2026 WashHub Laundry. All rights reserved.
        </p>
      </footer>

      {/* Floating WhatsApp button */}
      <a
        className="whatsapp"
        href="https://wa.me/919771413336"
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
      >
        WhatsApp
      </a>
    </div>
  );
}

export default App;