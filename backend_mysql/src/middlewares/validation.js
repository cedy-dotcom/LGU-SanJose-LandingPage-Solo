export const validate = (schema) => {
    return (req, res, next) => {
        const validation = schema.safeParse(req.body);
        
        if (!validation.success) {
            const errors = validation.error.issues.map((issue) => ({
                field: issue.path.join('.') || 'unknown field',
                message: issue.message
            }));
            
            return res.status(400).json({
                message: "Validation failed",
                errors,
                errorCount: errors.length
            });
        }
        
        req.body = validation.data;
        next();
    };
};