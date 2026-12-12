/**
 * Consistent JSON response envelope across all /api/v1 endpoints.
 */
export class ApiResponse {
  constructor(statusCode, message, data = null, meta = undefined) {
    this.success = statusCode < 400;
    this.message = message;
    this.data = data;
    if (meta !== undefined) {
      this.meta = meta;
    }
  }
}

export function sendResponse(res, statusCode, message, data = null, meta = undefined) {
  return res.status(statusCode).json(new ApiResponse(statusCode, message, data, meta));
}
