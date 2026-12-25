const mongoose = require('mongoose');
const Staff = require('../../models/staff.model');
const { ConflictError, NotFoundError } = require('../../core/error.response');
const K = require('../../common/k');

const createStaff = async (payload) => {
    if (payload.numberPhone) {
        payload.numberPhone = payload.numberPhone.trim();
    }
    if (payload.fullName) {
        payload.fullName = payload.fullName.trim();
    }
    if (payload.email) {
        payload.email = payload.email.trim() || null;
    } else {
        payload.email = null;
    }
    if (payload.cccd) {
        payload.cccd = payload.cccd.trim() || null;
    } else {
        payload.cccd = null;
    }
    if (payload.address) {
        payload.address = payload.address.trim() || null;
    } else {
        payload.address = null;
    }
    if (payload.notes) {
        payload.notes = payload.notes.trim() || null;
    } else {
        payload.notes = null;
    }
    if (payload.salary !== undefined && payload.salary !== null) {
        payload.salary = Number(payload.salary) || 0;
    }

    // Check if phone number is already used
    if (payload.numberPhone) {
        const existingStaff = await Staff.findOne({ numberPhone: payload.numberPhone });
        if (existingStaff) {
            throw new ConflictError({
                message: 'Số điện thoại này đã được đăng ký cho nhân viên khác.',
                code: K.CODE_DATA_EXISTS
            });
        }
    }

    // Check if CCCD is already used
    if (payload.cccd) {
        const existingCccd = await Staff.findOne({ cccd: payload.cccd });
        if (existingCccd) {
            throw new ConflictError({
                message: 'CCCD/CMND này đã tồn tại trong hệ thống.',
                code: K.CODE_DATA_EXISTS
            });
        }
    }

    return await Staff.create(payload);
};

const updateStaff = async (id, payload, managerBranchId = null) => {
    delete payload._id;
    delete payload.idStaff;

    if (payload.numberPhone !== undefined) {
        payload.numberPhone = payload.numberPhone ? payload.numberPhone.trim() : payload.numberPhone;
    }
    if (payload.fullName !== undefined) {
        payload.fullName = payload.fullName ? payload.fullName.trim() : payload.fullName;
    }
    if (payload.email !== undefined) {
        payload.email = payload.email && payload.email.trim() ? payload.email.trim() : null;
    }
    if (payload.cccd !== undefined) {
        payload.cccd = payload.cccd && payload.cccd.trim() ? payload.cccd.trim() : null;
    }
    if (payload.address !== undefined) {
        payload.address = payload.address && payload.address.trim() ? payload.address.trim() : null;
    }
    if (payload.notes !== undefined) {
        payload.notes = payload.notes && payload.notes.trim() ? payload.notes.trim() : null;
    }
    if (payload.salary !== undefined) {
        payload.salary = payload.salary !== null && payload.salary !== '' ? (Number(payload.salary) || 0) : 0;
    }

    const staff = await Staff.findById(id);
    if (!staff) {
        throw new NotFoundError({
            message: 'Không tìm thấy nhân viên.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    // Nếu là manager thì chỉ sửa được nhân viên thuộc branch của mình
    if (managerBranchId && staff.branchId.toString() !== managerBranchId.toString()) {
        const { BadRequestError } = require('../../core/error.response');
        throw new BadRequestError({
            message: 'Nhân viên này không thuộc chi nhánh của bạn.',
            code: K.CODE_UNAUTHORIZED_ACTION
        });
    }

    // Check unique conflicts khi sửa
    if (payload.numberPhone && payload.numberPhone !== staff.numberPhone) {
        const existingStaff = await Staff.findOne({ numberPhone: payload.numberPhone, _id: { $ne: id } });
        if (existingStaff) {
            throw new ConflictError({
                message: 'Số điện thoại này đã được sử dụng bởi nhân viên khác.',
                code: K.CODE_DATA_EXISTS
            });
        }
    }

    if (payload.cccd && payload.cccd !== staff.cccd) {
        const existingCccd = await Staff.findOne({ cccd: payload.cccd, _id: { $ne: id } });
        if (existingCccd) {
            throw new ConflictError({
                message: 'CCCD/CMND này đã được sử dụng bởi nhân viên khác.',
                code: K.CODE_DATA_EXISTS
            });
        }
    }

    // Loại bỏ các field không được undefined
    Object.keys(payload).forEach(key => payload[key] === undefined && delete payload[key]);

    return await Staff.findByIdAndUpdate(id, payload, { new: true });
};

const updateStaffStatus = async (id, status, managerBranchId = null) => {
    const staff = await Staff.findById(id);
    if (!staff) {
        throw new NotFoundError({
            message: 'Không tìm thấy nhân viên.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    if (managerBranchId && staff.branchId.toString() !== managerBranchId.toString()) {
        const { BadRequestError } = require('../../core/error.response');
        throw new BadRequestError({
            message: 'Nhân viên này không thuộc chi nhánh của bạn.',
            code: K.CODE_UNAUTHORIZED_ACTION
        });
    }

    staff.status = status;
    return await staff.save();
};

const getStaffs = async ({ branchId, status, position, search, page, limit, ...otherFilters } = {}) => {
    const baseFilter = {};
        if (branchId && branchId !== 'all' && branchId !== 'undefined' && branchId !== 'null' && mongoose.Types.ObjectId.isValid(branchId)) {
            baseFilter.branchId = branchId;
        }

        const queryFilter = { ...baseFilter, ...otherFilters };

        if (status && status !== "all") {
            queryFilter.status = status.trim();
        }

        if (position && position !== "all") {
            queryFilter.position = position.trim();
        }

        if (search && search.trim()) {
            const keyword = search.trim();
            const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const words = keyword.split(/\s+/).filter(Boolean);

            const searchConditions = [];

            // 1. Tìm kiếm theo toàn bộ chuỗi keyword
            const fullRegex = new RegExp(escapeRegex(keyword), 'i');
            searchConditions.push(
                { fullName: fullRegex },
                { numberPhone: fullRegex },
                { email: fullRegex }
            );

            // 2. Tìm kiếm theo từng từ (ví dụ nhập "Thanh Hải" thì có "Thanh" hoặc "Hải" đều ra kết quả)
            if (words.length > 1) {
                // Khớp nếu họ tên chứa tất cả các từ (vd nhập "Bùi Hải" khớp "Bùi Thanh Hải")
                searchConditions.push({
                    $and: words.map(w => ({
                        fullName: new RegExp(escapeRegex(w), 'i')
                    }))
                });

                // Khớp nếu bất kỳ từ nào xuất hiện trong họ tên, sđt, email
                words.forEach(w => {
                    const wRegex = new RegExp(escapeRegex(w), 'i');
                    searchConditions.push(
                        { fullName: wRegex },
                        { numberPhone: wRegex },
                        { email: wRegex }
                    );
                });
            }

            queryFilter.$or = searchConditions;
        }

        const isNoLimit = limit === '0' || limit === 'all' || limit === 0;
        const pageNum = Math.max(1, parseInt(page, 10) || 1);
        const limitNum = isNoLimit ? 0 : Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

        let staffQuery = Staff.find(queryFilter).sort({ createdAt: -1 });
        if (!isNoLimit) {
            staffQuery = staffQuery.skip((pageNum - 1) * limitNum).limit(limitNum);
        }

        const [staffs, totalFiltered, totalStaff, activeStaff, inactiveStaff] = await Promise.all([
            staffQuery,
            Staff.countDocuments(queryFilter),
            Staff.countDocuments(baseFilter),
            Staff.countDocuments({ ...baseFilter, status: 'active' }),
            Staff.countDocuments({ ...baseFilter, status: { $ne: 'active' } })
        ]);

        const totalPages = isNoLimit ? 1 : (Math.ceil(totalFiltered / limitNum) || 1);

        return {
            staffs,
            totalStaff,
            activeStaff,
            inactiveStaff,
            pagination: {
                page: isNoLimit ? 1 : pageNum,
                limit: isNoLimit ? totalFiltered : limitNum,
                total: totalFiltered,
                totalPages
            }
        };
    };

    module.exports = {
        createStaff,
        updateStaff,
        updateStaffStatus,
        getStaffs
    };
