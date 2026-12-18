import { PdfFile } from '../types/pdf.types';

/**
 * Navigation parameter lists for type-safe routing across OneDF.
 */
export type RootTabParamList = {
  HomeTab: undefined;
  RecentsTab: undefined;
  ToolsTab: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  PdfViewer: {
    file: PdfFile;
    initialPassword?: string;
  };
  PdfEditor: {
    file: PdfFile;
    password?: string;
  };
};
