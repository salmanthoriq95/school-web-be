import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { google } from 'googleapis';
import { Readable } from 'stream';
import * as path from 'path';

@Injectable()
export class GoogleDriveService {
  private driveClient;
  private folderId: string;
  private readonly logger = new Logger(GoogleDriveService.name);

  constructor(private configService: ConfigService) {
    this.initializeDriveClient();
    this.folderId = this.configService.get<string>(
      'GOOGLE_DRIVE_FOLDER_ID',
    ) as string;
  }

  private initializeDriveClient() {
    try {
      const credentialsPath = this.configService.get<string>(
        'GOOGLE_DRIVE_CREDENTIALS_PATH',
      );

      const auth = new google.auth.GoogleAuth({
        keyFile: credentialsPath,
        scopes: ['https://www.googleapis.com/auth/drive'],
      });

      this.driveClient = google.drive({
        version: 'v3',
        auth,
      });

      this.logger.log('Google Drive client initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize Google Drive client', error);
      throw new Error('Google Drive initialization failed');
    }
  }

  /**
   * Upload file ke Google Drive
   * @param file - File dari multer
   * @param fileName - Nama file yang akan disimpan
   * @returns Object dengan fileId dan webViewLink
   */
  async uploadFile(
    file: Express.Multer.File,
    fileName: string,
  ): Promise<{
    fileId: string;
    webViewLink: string;
    fileName: string;
  }> {
    try {
      // Generate unique filename dengan timestamp
      const timestamp = Date.now();
      const ext = path.extname(file.originalname);
      const uniqueName = `${timestamp}_${fileName}${ext}`;

      // Create file metadata
      const fileMetadata = {
        name: uniqueName,
        parents: [this.folderId],
        mimeType: file.mimetype,
      };

      // Create media
      const media = {
        mimeType: file.mimetype,
        body: Readable.from(file.buffer),
      };

      // Upload file
      const response = await this.driveClient.files.create({
        requestBody: fileMetadata,
        media: media,
        fields: 'id, webViewLink, name, mimeType',
      });

      const fileId = response.data.id;

      // Make file publicly readable (optional, untuk akses public)
      await this.driveClient.permissions.create({
        fileId: fileId,
        requestBody: {
          role: 'reader',
          type: 'anyone',
        },
      });

      this.logger.log(`File uploaded successfully: ${fileId}`);

      // Generate direct download link
      const directLink = `https://drive.google.com/uc?export=view&id=${fileId}`;

      return {
        fileId,
        webViewLink: directLink,
        fileName: uniqueName,
      };
    } catch (error) {
      this.logger.error('Failed to upload file to Google Drive', error);
      throw new Error(`Upload failed: ${error.message}`);
    }
  }

  /**
   * Delete file dari Google Drive
   * @param fileId - ID file di Google Drive
   */
  async deleteFile(fileId: string): Promise<void> {
    try {
      await this.driveClient.files.delete({
        fileId: fileId,
      });

      this.logger.log(`File deleted successfully: ${fileId}`);
    } catch (error) {
      this.logger.error(`Failed to delete file ${fileId}`, error);
      throw new Error(`Delete failed: ${error.message}`);
    }
  }

  /**
   * Get file metadata
   * @param fileId - ID file di Google Drive
   */
  async getFileMetadata(fileId: string) {
    try {
      const response = await this.driveClient.files.get({
        fileId: fileId,
        fields: 'id, name, mimeType, size, createdTime',
      });

      return response.data;
    } catch (error) {
      this.logger.error(`Failed to get file metadata ${fileId}`, error);
      throw new Error(`Get metadata failed: ${error.message}`);
    }
  }

  /**
   * Check if file exists in Google Drive
   * @param fileId - ID file di Google Drive
   */
  async fileExists(fileId: string): Promise<boolean> {
    try {
      await this.driveClient.files.get({
        fileId: fileId,
      });
      return true;
    } catch (error) {
      if (error.message.includes('404')) {
        return false;
      }
      throw error;
    }
  }
}
