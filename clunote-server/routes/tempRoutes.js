const express = require("express");
const router = express.Router();

const {
    createTemp,
    openTemp,
    saveTemp,
} = require("../controllers/tempController");

// Create temp file (initial)
router.post("/", createTemp);

// Open temp file
router.get("/:code", openTemp);

// Save temp file
router.post("/save", saveTemp);

module.exports = router;
