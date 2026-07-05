const { Router } = require("express");
const { semanticSearch, getPersonalizedRecommendations, getVideoSummary } = require("../controllers/ai.controller");
const { verifyJWT } = require("../middlewares/auth.middleware");

const router = Router();

router.get("/search", semanticSearch);
router.get("/recommendations", verifyJWT, getPersonalizedRecommendations);
router.get("/summary/:videoId", getVideoSummary);

module.exports = router;
