const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class UploadController {
    async uploadImage(req, res, next) {
        try {
            const { base64, dataUri, fileName } = req.body;
            const rawData = base64 || dataUri;
            if (!rawData) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Vui lòng cung cấp dữ liệu ảnh base64 hoặc dataUri'
                });
            }

            let base64Image = rawData;
            let ext = 'jpg';
            if (rawData.includes(';base64,')) {
                const parts = rawData.split(';base64,');
                const mime = parts[0].split(':')[1];
                if (mime) {
                    ext = mime.split('/')[1] || 'jpg';
                }
                base64Image = parts[1];
            } else if (fileName) {
                const fileExt = path.extname(fileName).replace('.', '');
                if (fileExt) ext = fileExt;
            }

            const buffer = Buffer.from(base64Image, 'base64');
            const uploadsDir = path.join(__dirname, '../../../uploads');
            if (!fs.existsSync(uploadsDir)) {
                fs.mkdirSync(uploadsDir, { recursive: true });
            }

            const randomId = crypto.randomBytes(8).toString('hex');
            const safeName = `${Date.now()}_${randomId}.${ext}`;
            const destPath = path.join(uploadsDir, safeName);

            fs.writeFileSync(destPath, buffer);

            const relativeUrl = `/uploads/${safeName}`;

            return res.status(200).json({
                status: 'success',
                message: 'Tải ảnh lên thành công',
                data: {
                    url: relativeUrl,
                    fileName: safeName,
                    size: buffer.length
                }
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new UploadController();
