import {
  Injectable,
  PipeTransform,
  BadRequestException,
  ArgumentMetadata,
} from '@nestjs/common';
import { IMAGE_CONFIG } from '../config/image.config';

interface MulterFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  destination: string;
  filename: string;
  path: string;
  buffer: Buffer;
}

@Injectable()
export class ImageValidationPipe implements PipeTransform<MulterFile> {
  transform(file: MulterFile | undefined, metadata: ArgumentMetadata) {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }

    // Check file size
    if (file.size > IMAGE_CONFIG.MAX_SIZE_BYTES) {
      throw new BadRequestException(
        `File size must not exceed ${IMAGE_CONFIG.MAX_SIZE_MB}MB`,
      );
    }

    // Check MIME type
    if (!IMAGE_CONFIG.ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      throw new BadRequestException(
        `Only JPEG images are allowed. Received: ${file.mimetype}`,
      );
    }

    // Check file extension
    const ext = file.originalname.split('.').pop()?.toLowerCase() as string;
    if (!IMAGE_CONFIG.ALLOWED_FORMATS.includes(ext)) {
      throw new BadRequestException(
        `Only .jpg and .jpeg files are allowed. Received: .${ext}`,
      );
    }

    return file;
  }
}
