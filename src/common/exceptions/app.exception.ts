export class AppException extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public errors?: any,
  ) {
    super(message);
    this.name = 'AppException';
  }
}

export class NotFoundException extends AppException {
  constructor(message: string = 'Resource not found') {
    super(404, message);
  }
}

export class BadRequestException extends AppException {
  constructor(message: string = 'Bad request', errors?: any) {
    super(400, message, errors);
  }
}

export class UnauthorizedException extends AppException {
  constructor(message: string = 'Unauthorized') {
    super(401, message);
  }
}

export class ConflictException extends AppException {
  constructor(message: string = 'Resource already exists') {
    super(409, message);
  }
}
