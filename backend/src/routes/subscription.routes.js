const { Router } = require("express");
const { toggleSubscription, getChannelSubscribers, getSubscribedChannels } = require("../controllers/subscription.controller");
const { verifyJWT } = require("../middlewares/auth.middleware");

const router = Router();

router.post("/:channelId", verifyJWT, toggleSubscription);
router.get("/:channelId/subscribers", getChannelSubscribers);
router.get("/me/channels", verifyJWT, getSubscribedChannels);

module.exports = router;
