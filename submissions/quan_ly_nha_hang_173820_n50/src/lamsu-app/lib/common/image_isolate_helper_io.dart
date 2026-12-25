import 'dart:convert';
import 'dart:io';
import 'dart:isolate';

import 'package:lamsu_app/common/image_isolate_service.dart';

Future<ProcessedImageData> processImageInIsolateImpl(String filePath) async {
  return await Isolate.run<ProcessedImageData>(() async {
    final file = File(filePath);
    if (!file.existsSync()) {
      throw Exception('Không tìm thấy tệp ảnh tại: $filePath');
    }

    final bytes = await file.readAsBytes();
    final fileName = filePath.split(Platform.pathSeparator).last;
    final mimeType = detectImageMimeType(fileName);
    final base64String = base64Encode(bytes);
    final dataUri = 'data:$mimeType;base64,$base64String';

    return ProcessedImageData(
      filePath: filePath,
      fileName: fileName,
      mimeType: mimeType,
      bytes: bytes,
      base64String: base64String,
      dataUri: dataUri,
      fileSize: bytes.length,
    );
  });
}
