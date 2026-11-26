function notFound(req, res, next) {
  res.status(404).render("errors/404", { title: "Page not found" });
}

function errorHandler(error, req, res, next) {
  console.error(error);
  if (res.headersSent) return next(error);

  const status = Number(error.status) || 500;
  res.status(status).render("errors/500", {
    title: "Something went wrong",
    message: process.env.NODE_ENV === "development" ? error.message : "An unexpected error occurred."
  });
}

module.exports = { notFound, errorHandler };
