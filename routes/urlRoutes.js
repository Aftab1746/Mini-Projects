const express = require("express");
const { createShortUrl, redirectToOriginalUrl, getUrlStats } = require("../controllers/urlController");

const routes = express.Router();

routes.route("/").post(createShortUrl);
routes.route("/api/stats/:code").get(getUrlStats);
routes.route("/:code").get(redirectToOriginalUrl);

module.exports = routes;