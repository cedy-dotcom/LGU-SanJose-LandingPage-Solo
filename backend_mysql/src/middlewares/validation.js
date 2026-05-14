export const validate = (schema) => {
    return (req, res, next) => {
        const validation = schema.safeParse(req.body);
        
        if (!validation.success) {
            const errors = validation.error.issues.map((issue) => ({
                field: issue.path.join('.') || 'unknown field',
                message: issue.message
            }));
            const message = errors[0]?.message || "Validation failed";
            
            console.error("Validation failed for request body:", {
                receivedData: req.body,
                errors: errors
            });
            
            return res.status(400).json({
                message,
                errors,
                errorCount: errors.length
            });
        }
        
        req.body = validation.data;
        next();
    };
};