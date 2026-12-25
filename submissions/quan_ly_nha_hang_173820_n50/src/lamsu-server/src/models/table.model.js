const mongoose = require('mongoose');

const customerSessionSchema = new mongoose.Schema(
    {
        customerName: {
            type: String,
            required: true,
            trim: true
        },
        phone: {
            type: String,
            default: '',
            trim: true
        },
        customerCount: {
            type: Number,
            default: 2,
            min: 1
        },
        checkInTime: {
            type: Date,
            default: Date.now
        },
        note: {
            type: String,
            default: '',
            trim: true
        }
    },
    { _id: false }
);

const reservationSchema = new mongoose.Schema(
    {
        customerName: {
            type: String,
            required: true,
            trim: true
        },
        phone: {
            type: String,
            default: '',
            trim: true
        },
        customerCount: {
            type: Number,
            default: 2,
            min: 1
        },
        reservationTime: {
            type: Date,
            default: null
        },
        note: {
            type: String,
            default: '',
            trim: true
        }
    },
    { _id: false }
);

const tableSchema = new mongoose.Schema(
    {
        tableNumber: {
            type: Number,
            required: true
        },
        capacity: {
            type: Number,
            enum: [2, 4, 6, 8],
            default: 4
        },
        status: {
            type: String,
            enum: ['available', 'occupied', 'reserved', 'inactive'],
            default: 'available'
        },
        branchId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Branch',
            required: true
        },
        // Thông tin khách đang dùng bữa tại bàn (Tablet bàn đọc thông tin này để chào mừng)
        currentCustomer: {
            type: customerSessionSchema,
            default: null
        },
        // Thông tin khách đặt bàn trước
        reservation: {
            type: reservationSchema,
            default: null
        }
    },
    {
        timestamps: true
    }
);

tableSchema.set('toJSON', {
    transform: function (_, ret, _) {
        ret.tableId = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
    }
});

module.exports = mongoose.model('Table', tableSchema);
