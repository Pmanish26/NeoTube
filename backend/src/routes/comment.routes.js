const { Router } = require("express");
const { addComment, getVideoComments, deleteComment, toggleCommentLike } = require("../controllers/comment.controller");
const { verifyJWT } = require("../middlewares/auth.middleware");

const router = Router();

router.get("/:videoId", getVideoComments);
router.post("/:videoId", verifyJWT, addComment);
router.delete("/:commentId", verifyJWT, deleteComment);
router.post("/:commentId/like", verifyJWT, toggleCommentLike);

module.exports = router;
