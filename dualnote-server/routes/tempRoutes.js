const express = require("express");
const router = express.Router();

const {
    createTemp,
    getTemp,
    updateTemp,
} = require("../controllers/tempController");

router.post("/", createTemp);
router.get("/:code", getTemp);
router.put("/:id", updateTemp);

module.exports = router;