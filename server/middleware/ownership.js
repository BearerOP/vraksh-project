const { isValidObjectId } = require("mongoose");
const Branch = require("../models/Branch");
const BranchItem = require("../models/BranchItem");

// These run after `protect`. A tree or link that belongs to someone else gets
// the same answer as one that does not exist, so ids cannot be probed.

const handle = (find, key, label) => async (req, res, next) => {
  try {
    const found = await find(req);
    if (!found) {
      return res
        .status(404)
        .json({ success: false, message: `${label} not found` });
    }
    req[key] = found;
    next();
  } catch (error) {
    next(error);
  }
};

/** Puts the user's own branch, from :branchId, on req.branch. */
const ownBranch = handle(
  ({ params, user }) =>
    isValidObjectId(params.branchId)
      ? Branch.findOne({ _id: params.branchId, userId: user._id })
      : null,
  "branch",
  "Branch",
);

/** Puts a link from one of the user's own branches, by :itemId, on req.item. */
const ownItem = handle(
  async ({ params, user }) => {
    if (!isValidObjectId(params.itemId)) return null;
    const item = await BranchItem.findById(params.itemId);
    if (!item) return null;
    const owned = await Branch.exists({ _id: item.branchId, userId: user._id });
    return owned ? item : null;
  },
  "item",
  "Item",
);

module.exports = { ownBranch, ownItem };
