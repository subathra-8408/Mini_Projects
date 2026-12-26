
const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Demo users
const demoUsers = {
    "admin-demo-token": {
        id: "U1",
        name: "Asha",
        role: "admin"
    },
    "doctor-demo-token": {
        id: "U2",
        name: "Dr. Kumar",
        role: "doctor"
    },
    "nurse-demo-token": {
        id: "U3",
        name: "Nurse Priya",
        role: "nurse",
        ward: "Ward-A"
    },
    "patient-demo-token": {
        id: "U4",
        name: "Ravi",
        role: "patient"
    },
    "other-patient-demo-token": {
        id: "U5",
        name: "Meena",
        role: "patient"
    }
};

// Sample patient records
const records = [
    {
        id: 101,
        patientId: "U4",
        patientName: "Ravi",
        ward: "Ward-A",
        doctorId: "U2",
        diagnosis: "Seasonal fever",
        treatment: "Rest and prescribed medication"
    },
    {
        id: 102,
        patientId: "U5",
        patientName: "Meena",
        ward: "Ward-B",
        doctorId: "U6",
        diagnosis: "Fracture",
        treatment: "Follow-up and physiotherapy"
    }
];

// Authentication middleware
function requireAuth(req, res, next) {
    const header = req.headers.authorization || "";
    const [scheme, token] = header.split(" ");

    if (scheme !== "Bearer" || !token || !demoUsers[token]) {
        return res.status(401).json({
            error: "Authentication required. Provide a valid demo Bearer token."
        });
    }

    req.user = demoUsers[token];
    next();
}

// Role-based permission middleware
function allowRoles(...roles) {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                error: "Forbidden: your role cannot perform this operation."
            });
        }
        next();
    };
}

// Record-level viewing permission
function canViewRecord(req, res, next) {
    const record = records.find(
        item => item.id === Number(req.params.id)
    );

    if (!record) {
        return res.status(404).json({
            error: "Patient record not found."
        });
    }

    const user = req.user;

    const permitted =
        user.role === "admin" ||
        (user.role === "doctor" && record.doctorId === user.id) ||
        (user.role === "nurse" && record.ward === user.ward) ||
        (user.role === "patient" && record.patientId === user.id);

    if (!permitted) {
        return res.status(403).json({
            error: "Access denied: you are not permitted to view this record."
        });
    }

    req.record = record;
    next();
}

// Admin views all records
app.get("/api/records",
    requireAuth,
    allowRoles("admin"),
    (req, res) => {
        res.status(200).json({
            count: records.length,
            data: records
        });
    }
);

// View individual record
app.get("/api/records/:id",
    requireAuth,
    canViewRecord,
    (req, res) => {
        res.status(200).json({
            data: req.record
        });
    }
);

// Update patient record
app.patch("/api/records/:id",
    requireAuth,
    allowRoles("admin", "doctor"),
    (req, res, next) => {
        const record = records.find(
            item => item.id === Number(req.params.id)
        );

        if (!record) {
            return res.status(404).json({
                error: "Patient record not found."
            });
        }

        if (req.user.role === "doctor" &&
            record.doctorId !== req.user.id) {
            return res.status(403).json({
                error: "Access denied: this patient is not assigned to you."
            });
        }

        req.record = record;
        next();
    },
    (req, res) => {
        const { diagnosis, treatment } = req.body;

        if (diagnosis === undefined && treatment === undefined) {
            return res.status(400).json({
                error: "Provide diagnosis or treatment to update."
            });
        }

        if (diagnosis !== undefined) {
            if (typeof diagnosis !== "string" || !diagnosis.trim()) {
                return res.status(400).json({
                    error: "Diagnosis must be a non-empty string."
                });
            }
            req.record.diagnosis = diagnosis.trim();
        }

        if (treatment !== undefined) {
            if (typeof treatment !== "string" || !treatment.trim()) {
                return res.status(400).json({
                    error: "Treatment must be a non-empty string."
                });
            }
            req.record.treatment = treatment.trim();
        }

        res.status(200).json({
            message: "Patient record updated successfully.",
            data: req.record
        });
    }
);

// Unknown endpoint
app.use((req, res) => {
    res.status(404).json({
        error: "API endpoint not found."
    });
});

// Invalid JSON handler
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({
            error: "Request body contains invalid JSON."
        });
    }
    next(err);
});

// Start server
app.listen(PORT, () => {
    console.log(`Hospital Access Control API running at http://localhost:${PORT}`);
});
