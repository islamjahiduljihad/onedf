import Share from 'react-native-share';
import { PdfFile } from '../types/pdf.types';

/**
 * Opens the native Android share sheet for a given PDF file.
 */
export const sharePdfFile = async (file: PdfFile): Promise<void> => {
  const fileUrl = file.path.startsWith('file://')
    ? file.path
    : `file://${file.path}`;

  try {
    await Share.open({
      title: `Share ${file.name}`,
      url: fileUrl,
      type: 'application/pdf',
      filename: file.name,
      failOnCancel: false,
    });
  } catch (error: any) {
    // Ignore user dismissal errors
    if (error?.message !== 'User did not share') {
      throw error;
    }
  }
};
