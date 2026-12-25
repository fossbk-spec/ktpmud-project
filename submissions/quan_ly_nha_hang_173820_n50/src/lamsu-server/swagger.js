const swaggerAutogen = require('swagger-autogen')();

const doc = {
  info: {
    title: 'Lamsu API Documentation',
    description: 'Tài liệu API cho Lamsu Server'
  },
  host: 'localhost:3000',
  schemes: ['http'],
  securityDefinitions: {
    bearerAuth: {
      type: 'apiKey',
      in: 'header',
      name: 'Authorization',
      description: 'Bearer Token'
    }
  },
  definitions: {
    RegisterResponse: {
      status: 'success',
      message: 'Đăng ký tài khoản thành công',
      data: {
        idUser: '6ab51fba...',
        username: 'table_01',
        email: 'user@example.com',
        displayName: 'Người Dùng Mới',
        numberPhone: '0123456789',
        role: 'guest',
        branchId: '6abc872cb51ff9270578c750',
        tableId: '6acc42af622bfa2810884cb0',
        status: 'active',
        createdAt: '2026-09-24T09:50:50.958Z'
      },
      access_token: null,
      refresh_token: null
    },
    LoginResponse: {
      status: 'success',
      message: 'Đăng nhập thành công',
      data: {
        idUser: '6ab51fba...',
        username: 'table_01',
        email: 'user@example.com',
        displayName: 'Người Dùng Mới',
        numberPhone: '0123456789',
        role: 'guest',
        branchId: '6abc872cb51ff9270578c750',
        tableId: '6acc42af622bfa2810884cb0',
        status: 'active'
      },
      access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      refresh_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
    },
    Branch: {
      idBranch: '6ab51fc...',
      branchCode: 'CN01',
      name: 'Chi nhánh Trung tâm',
      phone: '0901234567',
      address: '123 Đường ABC',
      province: 'Hà Nội',
      ward: 'Phường XYZ',
      location: {
        latitude: 21.028511,
        longitude: 105.804817
      },
      openingTime: '08:00',
      closingTime: '22:00',
      managerId: null,
      description: 'Chi nhánh chính',
      status: 'active',
      createdAt: '2026-09-24T09:50:50.958Z',
      updatedAt: '2026-09-24T09:50:50.958Z'
    },
    BranchResponse: {
      status: 'success',
      message: 'Tạo chi nhánh thành công',
      data: {
        $ref: '#/definitions/Branch'
      }
    },
    BranchListResponse: {
      status: 'success',
      message: 'Lấy danh sách chi nhánh thành công',
      data: [
        { $ref: '#/definitions/Branch' }
      ]
    },
    MenuItem: {
      idMenu: '65f1a23b9c8d1e2f3a4b5c6d',
      name: 'Phở bò tái lăn',
      description: 'Phở bò tái lăn chuẩn vị Hà Nội',
      price: 65000,
      discountPrice: 60000,
      unit: 'bát',
      category: 'Món chính',
      imageUrl: 'https://example.com/pho.jpg',
      isAvailable: true,
      isFeatured: true,
      createdAt: '2026-10-18T10:00:00.000Z',
      updatedAt: '2026-10-18T10:00:00.000Z'
    },
    MenuResponse: {
      status: 'success',
      message: 'Thao tác món ăn thành công',
      data: {
        $ref: '#/definitions/MenuItem'
      }
    },
    OrderItem: {
      _id: '65f1a23b9c8d1e2f3a4b5c70',
      menuId: '65f1a23b9c8d1e2f3a4b5c6d',
      name: 'Phở bò tái lăn',
      price: 60000,
      unit: 'bát',
      quantity: 2,
      note: 'Không hành',
      status: 'pending',
      createdAt: '2026-10-18T10:00:00.000Z'
    },
    Order: {
      idOrder: '65f1a23b9c8d1e2f3a4b5c71',
      orderCode: 'ORD261018-0001',
      branchId: '65f1a23b9c8d1e2f3a4b5c6e',
      tableId: '65f1a23b9c8d1e2f3a4b5c6a',
      items: [
        { $ref: '#/definitions/OrderItem' }
      ],
      totalAmount: 120000,
      discountAmount: 0,
      finalAmount: 120000,
      status: 'serving',
      paymentMethod: null,
      paidAt: null,
      note: 'Ưu tiên làm nhanh',
      createdAt: '2026-10-18T10:00:00.000Z',
      updatedAt: '2026-10-18T10:00:00.000Z'
    }
  }
};

const outputFile = './swagger-output.json';
const routes = ['./src/router/main.router.js'];

// Tạo file swagger-output.json
swaggerAutogen(outputFile, routes, doc);
