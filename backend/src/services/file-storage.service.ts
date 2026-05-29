import fs from 'fs/promises';
import path from 'path';
import { env } from '../config/env';

const REPORTS_SUBDIR = 'reports';

export const fileStorageService = {
  async ensureReportsDir() {
    const dir = path.join(env.UPLOAD_DIR, REPORTS_SUBDIR);
    await fs.mkdir(dir, { recursive: true });
    return dir;
  },

  async saveReportFile(reportId: string, ext: 'csv' | 'pdf', content: Buffer | string) {
    const dir = await this.ensureReportsDir();
    const filename = `${reportId}.${ext}`;
    const filePath = path.join(dir, filename);
    await fs.writeFile(filePath, content);
    return filePath;
  },

  async readReportFile(reportId: string, ext: 'csv' | 'pdf') {
    const filePath = path.join(env.UPLOAD_DIR, REPORTS_SUBDIR, `${reportId}.${ext}`);
    return fs.readFile(filePath);
  },

  async fileExists(reportId: string, ext: 'csv' | 'pdf') {
    try {
      const filePath = path.join(env.UPLOAD_DIR, REPORTS_SUBDIR, `${reportId}.${ext}`);
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  },

  getDownloadUrl(reportId: string, ext: 'csv' | 'pdf') {
    return `${env.API_BASE_URL}/api/reports/download/${ext}/${reportId}`;
  },
};
