const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
    {
        menuId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Menu',
            required: true
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        price: {
            type: Number,
            required: true,
            min: 0
        },
        unit: {
            type: String,
            default: 'phần',
            trim: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 1,
            default: 1
        },
        note: {
            type: String,
            default: '',
            trim: true
        },
        status: {
            type: String,
            enum: ['pending', 'cooking', 'ready', 'served', 'cancelled'],
            default: 'pending'
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        _id: true
    }
);

const orderSchema = new mongoose.Schema(
    {
        orderCode: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            uppercase: true
        },
        branchId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Branch',
            required: true
        },
        tableId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Table',
            required: true
        },
        tableHistoryId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'TableHistory',
            default: null
        },
        customerCount: {
            type: Number,
            default: 2,
            min: 1
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Auth',
            default: null
        },
        cashierId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Auth',
            default: null
        },
        items: [orderItemSchema],
        totalAmount: {
            type: Number,
            required: true,
            default: 0,
            min: 0
        },
        discountAmount: {
            type: Number,
            default: 0,
            min: 0
        },
        finalAmount: {
            type: Number,
            required: true,
            default: 0,
            min: 0
        },
        status: {
            type: String,
            enum: ['serving', 'paid', 'cancelled'],
            default: 'serving'
        },
        paymentMethod: {
            type: String,
            enum: ['cash', 'banking', 'card', null],
            default: null
        },
        paidAt: {
            type: Date,
            default: null
        },
        note: {
            type: String,
            default: '',
            trim: true
        }
    },
    {
        timestamps: true,
        collection: 'orders'
    }
);

orderSchema.index({ branchId: 1, status: 1, createdAt: -1 });
orderSchema.index({ tableId: 1, status: 1 });

orderSchema.set('toJSON', {
    transform: function (_, ret, _) {
        ret.idOrder = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
    }
});

module.exports = mongoose.model('Order', orderSchema);
