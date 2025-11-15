/**
 * IMAGE MANAGEMENT SERVICE
 *
 * Service ini menangani:
 * 1. Upload image ke Google Drive
 * 2. Save image metadata ke database
 * 3. Track penggunaan image (image_usage table)
 * 4. Delete image dari Google Drive jika tidak digunakan di tempat lain
 *
 * Key Concept:
 * - Setiap image bisa digunakan oleh multiple entities (news, teacher, home, dll)
 * - Saat delete entity, kita cek apakah image masih digunakan di tempat lain
 * - Jika image hanya digunakan oleh 1 entity, hapus juga di Google Drive
 * - Jika image digunakan oleh multiple entities, hanya hapus record, jangan hapus file
 */

import { Injectable, Logger } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { ImageEntity } from '../../domain/entities/image.entity';
import { ImageUsageEntity } from '../../domain/entities/image-usage.entity';
import { GoogleDriveService } from './google-drive.service';

export interface ImageUploadResult {
  imageId: number;
  googleDriveFileId: string;
  imageUrl: string;
  src: string;
}

export interface ImageUsageInfo {
  imageId: number;
  entityType: string;
  entityId: number;
  totalUsageCount: number;
}

@Injectable()
export class ImageManagementService {
  private readonly logger = new Logger(ImageManagementService.name);
  private imageRepository: Repository<ImageEntity>;
  private imageUsageRepository: Repository<ImageUsageEntity>;

  constructor(
    private dataSource: DataSource,
    private googleDriveService: GoogleDriveService,
  ) {
    this.imageRepository = this.dataSource.getRepository(ImageEntity);
    this.imageUsageRepository = this.dataSource.getRepository(ImageUsageEntity);
  }

  /**
   * Upload image dan save ke database dengan tracking usage
   *
   * @param file - File dari multer
   * @param entityType - Tipe entity yang menggunakan image ('news', 'teacher', 'home', dll)
   * @param entityId - ID dari entity
   * @param imageName - Custom name untuk image (opsional)
   * @returns ImageUploadResult dengan image ID dan URL
   */
  async uploadAndTrack(
    file: Express.Multer.File,
    entityType: string,
    entityId: number,
    imageName?: string,
  ): Promise<ImageUploadResult> {
    const fileName = imageName || `${entityType}_${entityId}`;

    // 1. Upload ke Google Drive
    const uploadResult = await this.googleDriveService.uploadFile(
      file,
      fileName,
    );

    // 2. Save image metadata ke database
    const imageEntity = this.imageRepository.create({
      title: uploadResult.fileName,
      src: uploadResult.webViewLink,
      google_drive_file_id: uploadResult.fileId,
      alt: `${entityType} image`,
    });

    const savedImage = await this.imageRepository.save(imageEntity);

    // 3. Track penggunaan image
    const imageUsage = this.imageUsageRepository.create({
      image_id: savedImage.image_id,
      entity_type: entityType,
      entity_id: entityId,
    });

    await this.imageUsageRepository.save(imageUsage);

    this.logger.log(
      `Image uploaded and tracked: ID=${savedImage.image_id}, EntityType=${entityType}, EntityID=${entityId}`,
    );

    return {
      imageId: savedImage.image_id,
      googleDriveFileId: uploadResult.fileId,
      imageUrl: uploadResult.webViewLink,
      src: uploadResult.webViewLink,
    };
  }

  /**
   * Get semua images yang digunakan oleh sebuah entity
   *
   * @param entityType - Tipe entity ('news', 'teacher', dll)
   * @param entityId - ID dari entity
   * @returns Array of images dengan usage info
   */
  async getImagesByEntity(
    entityType: string,
    entityId: number,
  ): Promise<ImageEntity[]> {
    const usages = await this.imageUsageRepository.find({
      where: { entity_type: entityType, entity_id: entityId },
      relations: ['image'],
    });

    return usages.map((usage) => usage.image);
  }

  /**
   * Get semua entities yang menggunakan sebuah image
   *
   * @param imageId - ID image
   * @returns Array of usage info
   */
  async getImageUsageInfo(imageId: number): Promise<ImageUsageInfo[]> {
    const usages = await this.imageUsageRepository.find({
      where: { image_id: imageId },
    });

    return usages.map((usage) => ({
      imageId: usage.image_id,
      entityType: usage.entity_type,
      entityId: usage.entity_id,
      totalUsageCount: usages.length,
    }));
  }

  /**
   * Delete image dengan smart tracking
   *
   * Scenario:
   * 1. Jika image hanya digunakan oleh 1 entity:
   *    - Hapus dari image_usage table
   *    - Hapus dari images table
   *    - Hapus dari Google Drive
   *
   * 2. Jika image digunakan oleh multiple entities:
   *    - Hapus dari image_usage table saja
   *    - Biarkan file di Google Drive dan di images table
   *
   * @param imageId - ID image
   * @returns Info tentang apa yang dihapus
   */
  async deleteImageIfUnused(imageId: number): Promise<{
    deleted: boolean;
    googleDriveDeleted: boolean;
    message: string;
  }> {
    // 1. Cek berapa banyak entities yang menggunakan image ini
    const usageCount = await this.imageUsageRepository.count({
      where: { image_id: imageId },
    });

    if (usageCount === 0) {
      this.logger.warn(`Image ${imageId} has no usage records`);
      return {
        deleted: false,
        googleDriveDeleted: false,
        message: 'No usage records found for this image',
      };
    }

    // 2. Jika hanya 1 usage, hapus juga di Google Drive
    if (usageCount === 1) {
      const image = await this.imageRepository.findOne({
        where: { image_id: imageId },
      });

      if (image && image.google_drive_file_id) {
        try {
          // Hapus di Google Drive
          await this.googleDriveService.deleteFile(image.google_drive_file_id);
          this.logger.log(
            `Deleted from Google Drive: ${image.google_drive_file_id}`,
          );
        } catch (error) {
          this.logger.error(
            `Failed to delete from Google Drive: ${error.message}`,
          );
          // Lanjutkan proses bahkan jika Google Drive delete gagal
        }
      }

      // Hapus image record dari database (cascade akan delete image_usage)
      if (!image) {
        this.logger.error(`Image record not found: ${imageId}`);
        return {
          deleted: false,
          googleDriveDeleted: false,
          message: 'Image record not found in database',
        };
      }

      await this.imageRepository.remove(image);
      this.logger.log(`Image record deleted: ${imageId}`);

      return {
        deleted: true,
        googleDriveDeleted: true,
        message: 'Image fully deleted (not used by other entities)',
      };
    }

    // 3. Jika digunakan oleh multiple entities, jangan hapus file
    return {
      deleted: false,
      googleDriveDeleted: false,
      message: `Image still in use by ${usageCount} entities, not deleting`,
    };
  }

  /**
   * Delete semua images yang digunakan oleh sebuah entity
   *
   * Scenario: Ketika sebuah news/teacher/study dihapus, hapus juga image-nya
   *
   * @param entityType - Tipe entity
   * @param entityId - ID entity
   * @returns Info tentang berapa image yang dihapus
   */
  async deleteImagesForEntity(
    entityType: string,
    entityId: number,
  ): Promise<{
    totalProcessed: number;
    fullyDeleted: number;
    message: string;
  }> {
    // 1. Get semua images yang digunakan entity ini
    const usages = await this.imageUsageRepository.find({
      where: { entity_type: entityType, entity_id: entityId },
    });

    if (usages.length === 0) {
      return {
        totalProcessed: 0,
        fullyDeleted: 0,
        message: 'No images associated with this entity',
      };
    }

    let fullyDeleted = 0;
    const imageIds = usages.map((u) => u.image_id);

    // 2. Delete image_usage records untuk entity ini
    await this.imageUsageRepository.delete({
      entity_type: entityType,
      entity_id: entityId,
    });

    // 3. Untuk setiap image, check apakah masih digunakan
    for (const imageId of imageIds) {
      const remainingUsages = await this.imageUsageRepository.count({
        where: { image_id: imageId },
      });

      // Jika tidak ada usage lagi, hapus image
      if (remainingUsages === 0) {
        const image = await this.imageRepository.findOne({
          where: { image_id: imageId },
        });

        if (image && image.google_drive_file_id) {
          try {
            await this.googleDriveService.deleteFile(
              image.google_drive_file_id,
            );
          } catch (error) {
            this.logger.error(
              `Failed to delete from Google Drive: ${error.message}`,
            );
          }
        }

        if (!image) {
          this.logger.warn(`Image record not found: ${imageId}`);
          continue; // Skip ke image berikutnya
        }

        await this.imageRepository.remove(image);
        fullyDeleted++;
      }
    }

    this.logger.log(
      `Processed ${imageIds.length} images for entity ${entityType}:${entityId}, fully deleted ${fullyDeleted}`,
    );

    return {
      totalProcessed: imageIds.length,
      fullyDeleted,
      message: `Processed ${imageIds.length} images, fully deleted ${fullyDeleted}`,
    };
  }

  /**
   * Update image untuk sebuah entity
   * Mengganti old image dengan new image, hapus old jika tidak digunakan
   *
   * @param entityType - Tipe entity
   * @param entityId - ID entity
   * @param oldImageId - ID old image (bisa null jika image baru)
   * @param newImageId - ID new image
   */
  async updateEntityImage(
    entityType: string,
    entityId: number,
    oldImageId: number | null,
    newImageId: number,
  ): Promise<void> {
    // 1. Hapus old image jika ada
    if (oldImageId) {
      const oldUsage = await this.imageUsageRepository.findOne({
        where: {
          entity_type: entityType,
          entity_id: entityId,
          image_id: oldImageId,
        },
      });

      if (oldUsage) {
        await this.imageUsageRepository.remove(oldUsage);
        await this.deleteImageIfUnused(oldImageId);
      }
    }

    // 2. Add tracking untuk new image
    const existingUsage = await this.imageUsageRepository.findOne({
      where: {
        entity_type: entityType,
        entity_id: entityId,
        image_id: newImageId,
      },
    });

    if (!existingUsage) {
      const newUsage = this.imageUsageRepository.create({
        image_id: newImageId,
        entity_type: entityType,
        entity_id: entityId,
      });

      await this.imageUsageRepository.save(newUsage);
    }

    this.logger.log(
      `Updated image for ${entityType}:${entityId} from ${oldImageId} to ${newImageId}`,
    );
  }

  /**
   * Get image metadata
   *
   * @param imageId - ID image
   */
  async getImage(imageId: number): Promise<ImageEntity> {
    const image = await this.imageRepository.findOne({
      where: { image_id: imageId },
      relations: ['usages'],
    });

    if (!image) {
      throw new Error(`Image not found: ${imageId}`);
    }

    return image;
  }

  /**
   * Get image dengan info tentang siapa yang menggunakannya
   *
   * @param imageId - ID image
   */
  async getImageWithUsage(
    imageId: number,
  ): Promise<ImageEntity & { usageDetails: ImageUsageInfo[] }> {
    const image = await this.getImage(imageId);
    const usageDetails = await this.getImageUsageInfo(imageId);

    return {
      ...image,
      usageDetails,
    };
  }
}
