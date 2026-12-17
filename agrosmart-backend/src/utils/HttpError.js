// Error yang pesannya boleh ditampilkan ke pengguna (misal: 400, 401, 409).
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
