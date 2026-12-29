// Returns { values } on success or { errors: { fieldName: 'message' } } on failure.
export function validateWithSchema(schema, values) {
    const result = schema.safeParse(values);
    if (result.success) return { values: result.data };
  
    const errors = {};
    result.error.issues.forEach((issue) => {
      const key = issue.path[0];
      if (key !== undefined && !(key in errors)) errors[key] = issue.message; // first message per field
    });
    return { errors };
  }