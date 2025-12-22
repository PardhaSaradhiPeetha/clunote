const express = require("express");
const router = express.Router();
const { saveFile } = require("../controllers/fileController");

router.post("/save", saveFile);

module.exports = router;
