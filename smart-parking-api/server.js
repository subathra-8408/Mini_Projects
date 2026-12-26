const express = require("express");
 
const app = express();
const PORT = process.env.PORT || 3000;
 
// Parse incoming JSON request bodies.
app.use(express.json());
 
// In-memory sample data. Data resets when the server restarts.
let slots = [
  { id: 1, slotNumber: "A-01", location: "Block A", vehicleType: "Car",
    status: "available", vehicleNumber: null },
  { id: 2, slotNumber: "A-02", location: "Block A", vehicleType: "Bike",
    status: "occupied", vehicleNumber: "TN45AB1234" },
  { id: 3, slotNumber: "B-01", location: "Block B", vehicleType: "Car",
    status: "available", vehicleNumber: null }
];
 
let nextId = 4;
const allowedStatuses = ["available", "occupied", "reserved"];
const allowedVehicleTypes = ["Car", "Bike", "EV"];
 
// GET: return all parking slots.
app.get("/api/slots", (req, res) => {
  const { status, vehicleType } = req.query;
  let result = slots;
 
  if (status) {
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status filter." });
    }
    result = result.filter(slot => slot.status === status);
  }
 
  if (vehicleType) {
    result = result.filter(
      slot => slot.vehicleType.toLowerCase() === vehicleType.toLowerCase()
    );
  }
 
  return res.status(200).json({
    count: result.length,
    data: result
  });
});
 
// GET: return one parking slot by ID.
app.get("/api/slots/:id", (req, res) => {
  const id = Number(req.params.id);
  const slot = slots.find(item => item.id === id);
 
  if (!Number.isInteger(id) || !slot) {
    return res.status(404).json({ error: "Parking slot not found." });
  }
 
  return res.status(200).json({ data: slot });
});
 
// POST: create a new parking slot.
app.post("/api/slots", (req, res) => {
  const { slotNumber, location, vehicleType } = req.body;
 
  if (!slotNumber || !location || !vehicleType) {
    return res.status(400).json({
      error: "slotNumber, location and vehicleType are required."
    });
  }
 
  if (!allowedVehicleTypes.includes(vehicleType)) {
    return res.status(400).json({
      error: "vehicleType must be Car, Bike or EV."
    });
  }
 
  const duplicate = slots.some(
    slot => slot.slotNumber.toLowerCase() === slotNumber.trim().toLowerCase()
  );
 
  if (duplicate) {
    return res.status(409).json({ error: "Slot number already exists." });
  }
 
  const newSlot = {
    id: nextId++,
    slotNumber: slotNumber.trim(),
    location: location.trim(),
    vehicleType,
    status: "available",
    vehicleNumber: null
  };
 
  slots.push(newSlot);
  return res.status(201).json({
    message: "Parking slot created successfully.",
    data: newSlot
  });
});
 
// PATCH: update slot information or parking status.
app.patch("/api/slots/:id", (req, res) => {
  const id = Number(req.params.id);
  const slot = slots.find(item => item.id === id);
 
  if (!Number.isInteger(id) || !slot) {
    return res.status(404).json({ error: "Parking slot not found." });
  }
 
  const { location, vehicleType, status, vehicleNumber } = req.body;
 
  if (location !== undefined) {
    if (typeof location !== "string" || !location.trim()) {
      return res.status(400).json({ error: "Location must be a non-empty string." });
    }
    slot.location = location.trim();
  }
 
  if (vehicleType !== undefined) {
    if (!allowedVehicleTypes.includes(vehicleType)) {
      return res.status(400).json({ error: "Invalid vehicleType." });
    }
    slot.vehicleType = vehicleType;
  }
 
  if (status !== undefined) {
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid parking status." });
    }
    slot.status = status;
  }
 
  if (vehicleNumber !== undefined) {
    if (vehicleNumber !== null && typeof vehicleNumber !== "string") {
      return res.status(400).json({ error: "vehicleNumber must be text or null." });
    }
    slot.vehicleNumber = vehicleNumber;
  }
 
  return res.status(200).json({
    message: "Parking slot updated successfully.",
    data: slot
  });
});
 
// DELETE: remove a parking slot.
app.delete("/api/slots/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = slots.findIndex(item => item.id === id);
 
  if (!Number.isInteger(id) || index === -1) {
    return res.status(404).json({ error: "Parking slot not found." });
  }
 
  const deletedSlot = slots.splice(index, 1)[0];
  return res.status(200).json({
    message: "Parking slot deleted successfully.",
    data: deletedSlot
  });
});
 
// Handle malformed JSON bodies.
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Request body contains invalid JSON." });
  }
  return next(err);
});
 
// Handle routes that do not exist.
app.use((req, res) => {
  res.status(404).json({ error: "API endpoint not found." });
});
 
app.listen(PORT, () => {
  console.log(`Smart Parking API is running at http://localhost:${PORT}`);
});
