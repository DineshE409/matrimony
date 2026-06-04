/**
 * Converts technical database/validation errors into human-readable, friendly error messages.
 */
const getFriendlyErrorMessage = (error) => {
    // If it's a Mongoose validation error
    if (error.name === 'ValidationError') {
        const messages = [];
        for (const field in error.errors) {
            const err = error.errors[field];
            
            // Format specific field names and validation kinds
            let fieldName = field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1').replace('_', ' ').trim();
            if (field === 'dob') fieldName = "Date of Birth";
            if (field === 'profile_holder') fieldName = "Profile Creator";
            if (field === 'profileImage') fieldName = "Profile Image";
            
            if (err.kind === 'required') {
                messages.push(`${fieldName} is required.`);
            } else if (err.kind === 'max') {
                if (field === 'dob') {
                    messages.push(`${fieldName} cannot be in the future.`);
                } else {
                    messages.push(`${fieldName} exceeds the maximum allowed value.`);
                }
            } else if (err.kind === 'min') {
                if (field === 'dob') {
                    messages.push(`${fieldName} must be after January 1, 1990.`);
                } else {
                    messages.push(`${fieldName} is below the minimum allowed value.`);
                }
            } else if (err.kind === 'maxlength') {
                messages.push(`${fieldName} exceeds the maximum length of ${err.properties.maxlength} characters.`);
            } else if (err.kind === 'minlength') {
                messages.push(`${fieldName} must be at least ${err.properties.minlength} characters long.`);
            } else if (err.kind === 'enum') {
                messages.push(`Invalid option selected for ${fieldName}.`);
            } else {
                messages.push(err.message);
            }
        }
        return messages.join(" ");
    }

    // If it's a duplicate key/unique index error (MongoError code 11000)
    if (error.code === 11000) {
        if (error.message.includes('userId') || error.message.includes('profileId')) {
            return "A profile already exists for this user account.";
        }
        if (error.message.includes('mail')) {
            return "This email address is already registered.";
        }
        return "Duplicate value detected. This field must be unique.";
    }

    // Cast error (e.g. invalid MongoDB ObjectId format)
    if (error.name === 'CastError') {
        let fieldName = error.path.charAt(0).toUpperCase() + error.path.slice(1);
        return `Invalid format for ${fieldName}.`;
    }

    // Fallback for other standard errors
    return error.message || "An unexpected error occurred. Please try again.";
};

module.exports = { getFriendlyErrorMessage };
