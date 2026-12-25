const express = require("express");
const router = express.Router();

const {
  getBranches,
  getBranch,
  createBranch,
  updateBranch,
  deleteBranch,
  getItems,
  getItem,
  createItem,
  updateItem,
  deleteItem,
  getBranchByUsername,
  reorderItems,
} = require("../controllers/branchController");

const { protect } = require("../middleware/auth");
const { ownBranch, ownItem } = require("../middleware/ownership");

router.get("/branches", protect, getBranches);

router.get("/branch/:branchId", protect, ownBranch, getBranch);

router.get("/branch/username/:username", getBranchByUsername);

router.post("/branch", protect, createBranch);

router.put("/branch/:branchId", protect, ownBranch, updateBranch);

router.delete("/branch/:branchId", protect, ownBranch, deleteBranch);

router.get("/branch/:branchId/items", protect, ownBranch, getItems);

router.get("/branch/item/:itemId", protect, ownItem, getItem);

router.post("/branch/:branchId/item", protect, ownBranch, createItem);

router.put("/branch/item/:itemId", protect, ownItem, updateItem);

router.delete("/branch/:branchId/:itemId", protect, ownBranch, deleteItem)

router.put("/branch/reorder/:branchId", protect, ownBranch, reorderItems);

module.exports = router;
