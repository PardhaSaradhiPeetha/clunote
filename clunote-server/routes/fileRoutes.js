const express = require("express");
const router = express.Router();

const { requireAuth } = require("../middleware/authMiddleware");
const {
    saveFile,
    getFiles,
    openFile,
    deleteFile,
} = require("../controllers/fileController");

router.use(requireAuth);
router.get("/", getFiles);
router.get("/:id", openFile);
router.post("/save", saveFile);
router.delete("/:id", deleteFile);

module.exports = router;
