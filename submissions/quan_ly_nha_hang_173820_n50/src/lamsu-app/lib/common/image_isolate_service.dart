import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:image_picker/image_picker.dart';
import 'package:lamsu_app/common/image_isolate_helper_stub.dart'
    if (dart.library.io) 'package:lamsu_app/common/image_isolate_helper_io.dart'
    as helper;

class ProcessedImageData {
  final String filePath;
  final String fileName;
  final String mimeType;
  final Uint8List bytes;
  final String base64String;
  final String dataUri;
  final int fileSize;

  const ProcessedImageData({
    required this.filePath,
    required this.fileName,
    required this.mimeType,
    required this.bytes,
    required this.base64String,
    required this.dataUri,
    required this.fileSize,
  });

  String get readableSize {
    if (fileSize < 1024) return '$fileSize B';
    if (fileSize < 1024 * 1024) {
      return '${(fileSize / 1024).toStringAsFixed(1)} KB';
    }
    return '${(fileSize / (1024 * 1024)).toStringAsFixed(2)} MB';
  }
}

String detectImageMimeType(String fileName, {String? fallbackMimeType}) {
  if (fallbackMimeType != null && fallbackMimeType.startsWith('image/')) {
    return fallbackMimeType;
  }
  final dotIndex = fileName.lastIndexOf('.');
  final extension =
      dotIndex != -1 ? fileName.substring(dotIndex + 1).toLowerCase() : '';
  switch (extension) {
    case 'png':
      return 'image/png';
    case 'webp':
      return 'image/webp';
    case 'gif':
      return 'image/gif';
    default:
      return 'image/jpeg';
  }
}

class ImageIsolateService {
  /// Đọc file từ bộ nhớ máy và chuyển đổi Bytes / Base64 DataUri trong Background Isolate (Mobile/Desktop).
  static Future<ProcessedImageData> processImageInIsolate(String filePath) {
    return helper.processImageInIsolateImpl(filePath);
  }

  /// Xử lý XFile từ ImagePicker tương thích cả Mobile (Isolate) lẫn Web (readAsBytes).
  static Future<ProcessedImageData> processXFile(XFile xFile) async {
    if (!kIsWeb) {
      return processImageInIsolate(xFile.path);
    }

    final bytes = await xFile.readAsBytes();
    final fileName = xFile.name.isNotEmpty ? xFile.name : 'image.jpg';
    final mimeType = detectImageMimeType(
      fileName,
      fallbackMimeType: xFile.mimeType,
    );
    final base64String = base64Encode(bytes);
    final dataUri = 'data:$mimeType;base64,$base64String';

    return ProcessedImageData(
      filePath: xFile.path,
      fileName: fileName,
      mimeType: mimeType,
      bytes: bytes,
      base64String: base64String,
      dataUri: dataUri,
      fileSize: bytes.length,
    );
  }
}
