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

router.use(verifyToken);
router.use(requireAuth);

router.get("/", getFiles);
router.get("/:id", openFile);
router.post("/save", saveFile);
router.delete("/:id", deleteFile);

module.exports = router;
