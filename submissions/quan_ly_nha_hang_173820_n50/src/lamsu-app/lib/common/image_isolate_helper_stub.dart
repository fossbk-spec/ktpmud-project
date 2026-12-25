import 'package:lamsu_app/common/image_isolate_service.dart';

Future<ProcessedImageData> processImageInIsolateImpl(String filePath) {
  throw UnsupportedError(
    'Đọc ảnh trực tiếp từ đường dẫn file không được hỗ trợ trên Web. Hãy dùng ImageIsolateService.processXFile.',
  );
}
