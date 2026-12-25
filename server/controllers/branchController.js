const Branch = require("../models/Branch");
const BranchItem = require("../models/BranchItem");

// Only these can be set by a request. Everything else, such as who owns a tree
// or which tree a link is on, is decided here.
const BRANCH_FIELDS = [
  "name",
  "description",
  "socialIcons",
  "templateId",
  "imageUrl",
  "backgroundImageUrl",
  "titleColor",
  "descriptionColor",
  "linkTextColor",
  "linkBorderSize",
  "linkBackgroundColor",
  "titleFont",
  "descriptionFont",
  "buttonTextFont",
  "avatarRounded",
];
const ITEM_FIELDS = [
  "title",
  "url",
  "description",
  "imageUrl",
  "iconUrl",
  "style",
  "active",
];

const pick = (source, fields) =>
  Object.fromEntries(
    fields
      .filter((field) => source?.[field] !== undefined)
      .map((field) => [field, source[field]])
  );

const getBranches = async (req, res) => {
  try {
    const userId = req.user._id;
    const branches = await Branch.find({ userId }).populate("items", [
      "_id",
      "branchId",
      "title",
      "index",
      "url",
      "description",
      "imageUrl",
      "iconUrl",
      "publisher",
      "createdAt",
      "style",
      "active",
      "templateId",
    ]);
    res.status(200).json({
      success: true,
      branches,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getBranch = async (req, res) => {
  res.status(200).json({
    success: true,
    data: req.branch,
  });
};

const getBranchByUsername = async (req, res) => {
  try {
    const branch = await Branch.findOne({ name: req.params.username }).populate(
      "items",
      [
        "_id",
        "branchId",
        "title",
        "index",
        "url",
        "description",
        "imageUrl",
        "createdAt",
        "style",
        "active",
        "templateId",
      ]
    );
    if (!branch) {
      return res.status(404).json({
        success: false,
        message: "Branch not found",
      });
    }
    res.status(200).json({
      success: true,
      data: branch,
    });
  } catch (error) {
    console.error("Error fetching branch by username:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const createBranch = async (req, res) => {
  const session = await Branch.startSession();
  session.startTransaction();

  try {
    const userId = req.user._id;
    const formData = req.body;
    const links = formData.links;

    // Check if branch name already exists
    const existingBranch = await Branch.findOne({ name: formData.name });
    if (existingBranch) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        success: false,
        message: "Branch name already exists",
      });
    }

    let branch = {
      userId,
      name: formData.name,
      description: formData.description,
      socialIcons: formData.socialIcons,
      templateId: formData.templateId,
      imageUrl: formData.imageUrl,
    };

    branch = await Branch.create([{ ...branch }], { session });

    const items = links.map((link, index) => ({
      ...pick(link, ITEM_FIELDS),
      branchId: branch[0]._id,
      index,
    }));

    const branchItems = await BranchItem.insertMany(items, { session });
    branch[0].items = branchItems.map((item) => item._id);

    await branch[0].save({ session });
    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      success: true,
      data: branch[0],
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Error creating branch:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateBranch = async (req, res) => {
  try {
    const updates = pick(req.body, BRANCH_FIELDS);

    if (updates.name !== undefined) {
      const taken = await Branch.exists({
        name: String(updates.name),
        _id: { $ne: req.branch._id },
      });
      if (taken) {
        return res.status(400).json({
          success: false,
          message: "This username is already taken!",
        });
      }
    }

    const branch = await Branch.findByIdAndUpdate(req.branch._id, updates, {
      new: true,
      runValidators: true,
    });
    res.status(200).json({
      success: true,
      data: branch,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteBranch = async (req, res) => {
  const session = await Branch.startSession();
  session.startTransaction();

  try {
    const { branch } = req;

    // Delete all items associated with the branch
    await BranchItem.deleteMany({ branchId: branch._id }, { session });
    
    // Delete the branch
    await Branch.findByIdAndDelete(branch._id, { session });
    
    await session.commitTransaction();
    session.endSession();

    res.status(200).json({
      success: true,
      message: "Branch and its items deleted successfully",
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Error deleting branch:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getItems = async (req, res) => {
  res.status(200).json({
    success: true,
    data: req.branch.items,
  });
};

const getItem = async (req, res) => {
  res.status(200).json({
    success: true,
    data: req.item,
  });
};

const createItem = async (req, res) => {
  try {
    const { branch } = req;
    const newItem = await BranchItem.create({
      ...pick(req.body, ITEM_FIELDS),
      branchId: branch._id,
      index: branch.items.length,
    });
    branch.items.push(newItem);
    await branch.save();
    res.status(201).json({
      success: true,
      data: branch.items,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateItem = async (req, res) => {
  try {
    const item = await BranchItem.findByIdAndUpdate(
      req.item._id,
      pick(req.body, ITEM_FIELDS),
      { new: true }
    );
    res.status(200).json({
      success: true,
      data: item,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteItem = async (req, res) => {
  try {
    const { branch } = req;
    const { itemId } = req.params;

    // Matching the branch as well keeps this to links on the user's own tree.
    await BranchItem.deleteOne({ _id: itemId, branchId: branch._id });
    branch.items = branch.items.filter((id) => id.toString() !== itemId);
    await branch.save();
    res.status(200).json({
      success: true,
      data: branch.items,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const reorderItems = async (req, res) => {
  try {
    const { branch } = req;
    const current = branch.items.map(String);
    const itemIds = Array.isArray(req.body.itemIds)
      ? [...new Set(req.body.itemIds.map(String))]
      : null;

    if (!itemIds || itemIds.some((id) => !current.includes(id))) {
      return res.status(400).json({
        success: false,
        message: "The new order must only list links on this branch",
      });
    }

    // Links the request left out, such as one just added in another tab, stay
    // at the end instead of disappearing.
    const order = [...itemIds, ...current.filter((id) => !itemIds.includes(id))];
    branch.items = order;
    await branch.save();

    await Promise.all(
      order.map((itemId, index) =>
        BranchItem.updateOne({ _id: itemId, branchId: branch._id }, { index })
      )
    );

    res.status(200).json({
      success: true,
      data: branch.items,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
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
  reorderItems
};
