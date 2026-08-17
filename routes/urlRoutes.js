const express = require("express");
const { createShortUrl, redirectToOriginalUrl } = require("../controllers/urlController");

const routes = express.Router();

routes.route("/").post(createShortUrl);
routes.route("/:code").get(redirectToOriginalUrl);

module.exports = routes;