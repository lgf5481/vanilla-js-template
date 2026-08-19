/**
 * HttpError：业务层抛出带 HTTP 状态码的错误，由统一错误处理中间件捕获。
 */
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}
