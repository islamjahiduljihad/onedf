import ReactNativeBlobUtil from 'react-native-blob-util';
import { PDFDocument } from '@cantoo/pdf-lib';
import { Buffer } from 'buffer';
import { PdfFile } from '../types/pdf.types';
import { APP_CONFIG } from '../constants/appConfig';
import {
  extractFolderName,
  generateOutputFileName,
  normalizePath,
} from '../utils/fileHelpers';

/**
 * Ensures the OneDF output directory exists inside Public Documents.
 */
export const ensureOutputDirectory = async (): Promise<string> => {
  const outputDir = `/storage/emulated/0/Documents/${APP_CONFIG.OUTPUT_FOLDER_NAME}`;
  const exists = await ReactNativeBlobUtil.fs.exists(outputDir);
  if (!exists) {
    await ReactNativeBlobUtil.fs.mkdir(outputDir);
  }
  return outputDir;
};

/**
 * Encrypts a PDF file with a user password and saves a new locked copy.
 *
 * @param sourceFile - The original PdfFile object
 * @param password - Password required to open the locked PDF
 * @returns Metadata of the newly created locked PdfFile
 */
export const lockPdfWithPassword = async (
  sourceFile: PdfFile,
  password: string,
): Promise<PdfFile> => {
  if (!password.trim()) {
    throw new Error('Password cannot be empty.');
  }

  // 1. Read original PDF as base64
  const base64Content = await ReactNativeBlobUtil.fs.readFile(
    sourceFile.path,
    'base64',
  );
  const pdfBytes = Buffer.from(base64Content, 'base64');

  // 2. Load into pdf-lib and apply encryption
  const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });

  await pdfDoc.encrypt({
    userPassword: password,
    ownerPassword: password,
    permissions: {
      printing: 'highResolution',
      modifying: false,
      copying: false,
      annotating: false,
      fillingForms: false,
      contentAccessibility: true,
      documentAssembly: false,
    },
  });

  // 3. Serialize & save to OneDF output directory
  const encryptedBytes = await pdfDoc.save();
  const encryptedBase64 = Buffer.from(encryptedBytes).toString('base64');

  const outputDir = await ensureOutputDirectory();
  const outputFileName = generateOutputFileName(sourceFile.name, 'locked');
  const outputPath = `${outputDir}/${outputFileName}`;

  await ReactNativeBlobUtil.fs.writeFile(outputPath, encryptedBase64, 'base64');

  const stat = await ReactNativeBlobUtil.fs.stat(outputPath);
  const cleanPath = normalizePath(outputPath);

  return {
    id: cleanPath,
    name: outputFileName,
    path: cleanPath,
    size: Number(stat.size) || encryptedBytes.length,
    lastModified: Date.now(),
    folderName: extractFolderName(cleanPath),
    isLocked: true,
  };
};
