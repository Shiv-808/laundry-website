
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { SpeedInsights } from "@vercel/speed-insights/react";

import App from "./App.jsx";
import Admin from "./Admin.jsx";
import TrackOrder from "./TrackOrder.jsx";

import "./index.css";

// URL ke according correct page show karna
const currentPath = window.location.pathname;

let Page;

if (currentPath.startsWith("/admin")) {
  Page = Admin;
} else if (currentPath.startsWith("/track")) {
  Page = TrackOrder;
} else {
  Page = App;
}

// React website render karna
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Page />
    <SpeedInsights />
  </StrictMode>
);
