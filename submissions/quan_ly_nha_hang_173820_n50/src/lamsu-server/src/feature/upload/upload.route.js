const express = require('express');
const router = express.Router();
const uploadController = require('./upload.controller');
const { verifyToken } = require('../../middleware/auth.middleware');

router.post(
    '/',
    verifyToken,
    /* 
       #swagger.tags = ['Upload']
       #swagger.summary = 'Tải ảnh lên hệ thống'
       #swagger.description = 'Nhận dữ liệu ảnh base64/dataUri từ thiết bị, ghi file vào thư mục tĩnh /uploads và trả về đường dẫn URL ảnh.'
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.parameters['body'] = {
           in: 'body',
           required: true,
           schema: {
               dataUri: 'data:image/jpeg;base64,...',
               fileName: 'dish.jpg'
           }
       }
       #swagger.responses[200] = {
           description: 'Tải ảnh thành công',
           schema: {
               status: 'success',
               message: 'Tải ảnh lên thành công',
               data: {
                   url: '/uploads/1700000000000_abc123.jpg',
                   fileName: '1700000000000_abc123.jpg',
                   size: 102400
               }
           }
       }
    */
    uploadController.uploadImage
);

module.exports = router;
