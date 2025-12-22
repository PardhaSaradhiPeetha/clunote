const express = require("express");
const router = express.Router();

const tempController = require("../controllers/tempController");

router.post("/", tempController.createTemp);
router.post("/save", tempController.saveTemp); 
router.get("/:code", tempController.openTemp);

module.exports = router;
