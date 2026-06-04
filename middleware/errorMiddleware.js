const errorHandler = (err, req, res, next) => {

    console.error(err.stack);

    res.status(500).json({
        success: false,
        error: err.message || "Server Error"
    });
};

const notFound = (req, res) => {
    res.status(404).json({
        success: false,
        error: "Route not found"
    });
};

export { errorHandler, notFound };