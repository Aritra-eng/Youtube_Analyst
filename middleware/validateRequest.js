import Joi from "joi";

const validateYoutubeURL = (req, res, next) => {

    const schema = Joi.object({
        url: Joi.string().uri().required()
    });

    const { error } = schema.validate(req.body);

    if (error) {
        return res.status(400).json({
            error: error.details[0].message
        });
    }

    next();
};

export default validateYoutubeURL;