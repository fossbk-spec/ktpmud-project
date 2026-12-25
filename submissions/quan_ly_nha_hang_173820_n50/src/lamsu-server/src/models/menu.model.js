const mongoose = require('mongoose');

const menuSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },

        description: {
            type: String,
            default: '',
            trim: true
        },

        price: {
            type: Number,
            required: true,
            min: 0
        },

        discountPrice: {
            type: Number,
            min: 0,
            default: null
        },

        unit: {
            type: String,
            default: 'phần',
            trim: true
        },

        category: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        imageUrl: {
            type: String,
            default: ''
        },

        isAvailable: {
            type: Boolean,
            default: true
        },

        isFeatured: {
            type: Boolean,
            default: false
        },

        isDeleted: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true,
        collection: 'menu'
    }
);

menuSchema.index({ category: 1, isAvailable: 1, isDeleted: 1 });
menuSchema.index({ name: 'text', description: 'text' });

menuSchema.set('toJSON', {
    transform: function (_, ret, _) {
        ret.idMenu = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
    }
});

module.exports = mongoose.model('Menu', menuSchema);
