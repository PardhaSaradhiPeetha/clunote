const express = require("express");
const router = express.Router();

const {
    verifyToken,
    requireAuth,
} = require("../middleware/authMiddleware");

const {
    saveFile,
    getFiles,
    openFile,
    deleteFile,
} = require("../controllers/fileController");

router.use(verifyToken);   // attach req.user
router.use(requireAuth);   // block if not logged in

router.get("/", getFiles);
router.get("/:id", openFile);
router.post("/save", saveFile);
router.delete("/:id", deleteFile);

module.exports = router;
