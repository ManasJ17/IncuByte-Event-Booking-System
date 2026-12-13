import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

export interface UploadFile {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
}

export interface StorageProvider {
  save(file: UploadFile): Promise<string>;
  remove(url: string): Promise<void>;
}

export const uploadDirectory = path.resolve(
  path.resolve(__dirname, '../../..'),
  process.env.UPLOAD_DIR || 'server/uploads'
);

const extensions: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp'
};

function isImageContent(file: UploadFile) {
  if (file.mimetype === 'image/jpeg') return file.buffer[0] === 0xff && file.buffer[1] === 0xd8 && file.buffer[2] === 0xff;
  if (file.mimetype === 'image/png') return file.buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (file.mimetype === 'image/webp') return file.buffer.toString('ascii', 0, 4) === 'RIFF' && file.buffer.toString('ascii', 8, 12) === 'WEBP';
  return false;
}

export class LocalStorageProvider implements StorageProvider {
  private readonly directory = uploadDirectory;

  async save(file: UploadFile): Promise<string> {
    const extension = extensions[file.mimetype];
    if (!extension || !isImageContent(file)) throw Object.assign(new Error('Upload must be a valid JPEG, PNG, or WebP image.'), { statusCode: 400, code: 'INVALID_IMAGE' });
    await mkdir(this.directory, { recursive: true });
    const filename = `${randomUUID()}${extension}`;
    await writeFile(path.join(this.directory, filename), file.buffer, { flag: 'wx' });
    return `/uploads/${filename}`;
  }

  async remove(url: string): Promise<void> {
    if (!url.startsWith('/uploads/')) return;
    await unlink(path.join(this.directory, path.basename(url))).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== 'ENOENT') throw error;
    });
  }
}

export const storage: StorageProvider = new LocalStorageProvider();
