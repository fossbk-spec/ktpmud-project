const staffService = require('./staff.service');
const { SuccessResponse } = require('../../core/success.response');
const { BadRequestError } = require('../../core/error.response');
const K = require('../../common/k');
const Auth = require('../../models/auth.model');

// Helper function để lấy branchId nếu là manager, và check quyền
const checkRoleAndGetBranchId = async (requester) => {
    if (requester.role === 'admin') {
        return null; // Admin full quyền
    } else if (requester.role === 'manager') {
        const user = await Auth.findById(requester.idUser);
        if (!user || !user.branchId) {
            throw new BadRequestError({
                message: 'Quản lý này chưa được gán vào chi nhánh nào.',
                code: K.CODE_UNAUTHORIZED_ACTION
            });
        }
        return user.branchId;
    } else {
        throw new BadRequestError({
            message: 'Bạn không có quyền thực hiện hành động này.',
            code: K.CODE_UNAUTHORIZED_ACTION
        });
    }
};

const createStaff = async (req, res, next) => {
    try {
        const managerBranchId = await checkRoleAndGetBranchId(req.user);
        const payload = req.body;

        if (managerBranchId) {
            // Manager bắt buộc tạo nhân sự vào nhánh của mình
            payload.branchId = managerBranchId;
        } else if (!payload.branchId) {
            const user = await Auth.findById(req.user.idUser);
            if (user && user.branchId) {
                payload.branchId = user.branchId;
            } else {
                const Branch = require('../../models/branch.model');
                const defaultBranch = await Branch.findOne({ status: 'active' }) || await Branch.findOne();
                if (defaultBranch) {
                    payload.branchId = defaultBranch._id;
                } else {
                    throw new BadRequestError({
                        message: 'Vui lòng cung cấp branchId hoặc tạo ít nhất một chi nhánh trong hệ thống trước.',
                        code: K.CODE_MISSING_DATA
                    });
                }
            }
        }

        if (!payload.fullName || !payload.numberPhone) {
            throw new BadRequestError({
                message: 'Vui lòng cung cấp đầy đủ họ tên và số điện thoại.',
                code: K.CODE_MISSING_DATA
            });
        }

        const newStaff = await staffService.createStaff(payload);
        new SuccessResponse({
            message: 'Thêm nhân sự thành công',
            data: newStaff
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const updateStaff = async (req, res, next) => {
    try {
        const managerBranchId = await checkRoleAndGetBranchId(req.user);
        const { id } = req.params;
        const payload = req.body;

        if (managerBranchId && payload.branchId && payload.branchId.toString() !== managerBranchId.toString()) {
            throw new BadRequestError({
                message: 'Bạn không có quyền chuyển nhân sự sang chi nhánh khác.',
                code: K.CODE_UNAUTHORIZED_ACTION
            });
        }

        const updatedStaff = await staffService.updateStaff(id, payload, managerBranchId);
        new SuccessResponse({
            message: 'Cập nhật thông tin nhân sự thành công',
            data: updatedStaff
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const updateStaffStatus = async (req, res, next) => {
    try {
        const managerBranchId = await checkRoleAndGetBranchId(req.user);
        const { id } = req.params;
        const { status } = req.body;

        if (!['active', 'inactive', 'resigned'].includes(status)) {
            throw new BadRequestError({ message: 'Trạng thái không hợp lệ (chỉ được phép: active, inactive, resigned).' });
        }

        const updatedStaff = await staffService.updateStaffStatus(id, status, managerBranchId);
        new SuccessResponse({
            message: 'Cập nhật trạng thái thành công',
            data: updatedStaff
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const getStaffs = async (req, res, next) => {
    try {
        const managerBranchId = await checkRoleAndGetBranchId(req.user);
        
        let { branchId, status, position, search, page, limit, ...otherFilters } = req.query;

        // Nếu là manager thì ép cứng phải lấy nhánh của họ
        if (managerBranchId) {
            branchId = managerBranchId;
        } else if (branchId === 'all') {
            branchId = undefined;
        }

        const result = await staffService.getStaffs({
            branchId,
            status,
            position,
            search,
            page,
            limit,
            ...otherFilters
        });

        new SuccessResponse({
            message: 'Lấy danh sách nhân sự thành công',
            totalStaff: result.totalStaff,
            activeStaff: result.activeStaff,
            inactiveStaff: result.inactiveStaff,
            statistic: {
                total: result.totalStaff,
                active: result.activeStaff,
                inactive: result.inactiveStaff
            },
            pagination: result.pagination,
            data: result.staffs
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const getStaffPositions = (req, res, next) => {
    try {
        const positions = [
            { id: 'waiter', name: 'Phục vụ' },
            { id: 'cashier', name: 'Thu ngân' },
            { id: 'chef', name: 'Bếp' }
        ];
        
        new SuccessResponse({
            message: 'Lấy danh sách vị trí nhân sự thành công',
            data: positions
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const getRoles = (req, res, next) => {
    try {
        const { raw } = req.query;
        if (raw === 'true') {
            return new SuccessResponse({
                message: 'Lấy danh sách vai trò thành công',
                data: K.ROLES
            }).send(res);
        }

        const roles = [
            { id: 'admin', name: 'Quản trị viên' },
            { id: 'manager', name: 'Quản lý' },
            { id: 'staff', name: 'Nhân viên' },
            { id: 'guest', name: 'Khách (Tablet bàn)' }
        ];

        new SuccessResponse({
            message: 'Lấy danh sách vai trò thành công',
            data: roles,
            roles: K.ROLES
        }).send(res);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createStaff,
    updateStaff,
    updateStaffStatus,
    getStaffs,
    getStaffPositions,
    getRoles
};

