const Branch = require('../../models/branch.model');
const Auth = require('../../models/auth.model');
const authService = require('../auth/auth.service');
const mongoose = require('mongoose');

const { ConflictError, NotFoundError, BadRequestError } = require('../../core/error.response');
const K = require('../../common/k');


const createBranch = async (payload) => {
    const existingBranch = await Branch.findOne({ branchCode: payload.branchCode });
    if (existingBranch) {
        throw new ConflictError({
            message: 'Mã chi nhánh đã tồn tại.',
            code: K.CODE_DATA_EXISTS
        });
    }
    const newBranch = await Branch.create(payload);
    return newBranch;
};

const getAllBranches = async (query = {}) => {
    let filter = {};
    const { status, branchId } = typeof query === 'string' ? { status: query } : query;

    if (status) {
        filter.status = status;
    }

    if (branchId) {
        if (!mongoose.Types.ObjectId.isValid(branchId)) {
            throw new BadRequestError({
                message: 'ID chi nhánh không hợp lệ.',
                code: K.CODE_INVALID_FORMAT
            });
        }
        filter._id = branchId;
    }

    const branches = await Branch.find(filter).sort({ createdAt: -1 }).populate('managerId');
    return branches.map(branch => {
        const branchJson = branch.toJSON();
        const managerObj = branchJson.managerId;
        
        if (managerObj && typeof managerObj === 'object') {
            branchJson.manager = managerObj;
            branchJson.managerId = managerObj.idUser || managerObj._id;
        } else {
            branchJson.manager = null;
        }
        
        return branchJson;
    });
};

const updateBranch = async (id, payload) => {
    // Nếu có đổi mã chi nhánh, kiểm tra trùng lặp
    if (payload.branchCode) {
        const existingBranch = await Branch.findOne({ branchCode: payload.branchCode, _id: { $ne: id } });
        if (existingBranch) {
            throw new ConflictError({
                message: 'Mã chi nhánh đã tồn tại ở một chi nhánh khác.',
                code: K.CODE_DATA_EXISTS
            });
        }
    }

    const updatedBranch = await Branch.findByIdAndUpdate(id, payload, { new: true });
    if (!updatedBranch) {
        throw new NotFoundError({
            message: 'Không tìm thấy chi nhánh.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }
    return updatedBranch;
};

const updateBranchStatus = async (id, status) => {
    const updatedBranch = await Branch.findByIdAndUpdate(id, { status }, { new: true });
    if (!updatedBranch) {
        throw new NotFoundError({
            message: 'Không tìm thấy chi nhánh.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    // Cascade update status for employees and manager
    await Auth.updateMany({ branchId: id }, { status });

    return updatedBranch;
};

const removeBranchManager = async (id) => {
    const branch = await Branch.findById(id);
    if (!branch) {
        throw new NotFoundError({
            message: 'Không tìm thấy chi nhánh.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    if (!branch.managerId) {
        throw new BadRequestError({
            message: 'Chi nhánh này hiện chưa có tài khoản quản lý.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    const oldManagerId = branch.managerId;
    branch.managerId = null;
    await branch.save();

    // Thu hồi (xóa) tài khoản quản lý cũ để không còn quyền truy cập chi nhánh
    if (oldManagerId) {
        await Auth.findByIdAndDelete(oldManagerId);
    }
    await Auth.deleteMany({ branchId: branch._id, role: 'manager' });

    return branch;
};

module.exports = {
    createBranch,
    getAllBranches,
    updateBranch,
    updateBranchStatus,
    removeBranchManager
};

