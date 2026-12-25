
const mongoose = require('mongoose');

const tableHistorySchema = new mongoose.Schema(
    {
        customerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Customer',
            required: true
        },

        tableId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Table',
            required: false
        },

        startTime: {
            type: Date,
            required: true,
            default: Date.now
        },

        endTime: {
            type: Date,
            default: null
        }
    },
    {
        versionKey: false
    }
);

module.exports = mongoose.model('TableHistory', tableHistorySchema);