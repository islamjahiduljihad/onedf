export const addImageWatermarkToPdf = async (
  sourceFile: PdfFile,
  imageUri: string,
  mimeType: string,
): Promise<PdfFile> => {
  const base64Pdf = await ReactNativeBlobUtil.fs.readFile(
    sourceFile.path,
    'base64',
  );
  const pdfDoc = await PDFDocument.load(Buffer.from(base64Pdf, 'base64'), {
    ignoreEncryption: true,
  });

  // Copy content:// image URI to cache if needed
  let resolvedImgPath = imageUri;
  if (imageUri.startsWith('content://')) {
    const cacheImg = `${
      ReactNativeBlobUtil.fs.dirs.CacheDir
    }/wm_${Date.now()}.img`;
    await ReactNativeBlobUtil.fs.cp(imageUri, cacheImg);
    resolvedImgPath = cacheImg;
  }

  const base64Img = await ReactNativeBlobUtil.fs.readFile(
    resolvedImgPath,
    'base64',
  );
  const imgBytes = Buffer.from(base64Img, 'base64');

  const embeddedImage = mimeType.toLowerCase().includes('png')
    ? await pdfDoc.embedPng(imgBytes)
    : await pdfDoc.embedJpg(imgBytes);

  pdfDoc.getPages().forEach(page => {
    const { width, height } = page.getSize();
    const targetW = width * 0.45;
    const scale = targetW / embeddedImage.width;
    const targetH = embeddedImage.height * scale;

    page.drawImage(embeddedImage, {
      x: (width - targetW) / 2,
      y: (height - targetH) / 2,
      width: targetW,
      height: targetH,
      opacity: 0.25,
    });
  });

  const savedBytes = await pdfDoc.save();
  return saveModifiedPdf(sourceFile, savedBytes);
};
