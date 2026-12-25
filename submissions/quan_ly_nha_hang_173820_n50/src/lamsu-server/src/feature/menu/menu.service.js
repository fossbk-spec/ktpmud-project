const mongoose = require('mongoose');
const Menu = require('../../models/menu.model');
const { BadRequestError, NotFoundError, ConflictError } = require('../../core/error.response');
const K = require('../../common/k');

const validateId = (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new BadRequestError({
            message: 'ID món ăn không đúng định dạng ObjectId.',
            code: K.CODE_INVALID_FORMAT
        });
    }
};

const checkManagePermission = (user) => {
    if (!user || !['admin', 'manager'].includes(user.role)) {
        throw new BadRequestError({
            message: 'Chỉ Admin hoặc Quản lý mới có quyền thực hiện thao tác này.',
            code: K.CODE_UNAUTHORIZED_ACTION
        });
    }
};

const checkStatusPermission = (user) => {
    if (!user || !['admin', 'manager', 'staff'].includes(user.role)) {
        throw new BadRequestError({
            message: 'Bạn không có quyền thay đổi trạng thái món ăn.',
            code: K.CODE_UNAUTHORIZED_ACTION
        });
    }
};

/**
 * Lấy danh sách món ăn (có phân trang, tìm kiếm, lọc theo danh mục, giá, trạng thái)
 */
const getMenus = async (query = {}, user) => {
    const filter = {
        isDeleted: false
    };

    const isStaffOrHigher = user && ['admin', 'manager', 'staff'].includes(user.role);

    // Khách hàng (guest) hoặc chưa có quyền chỉ xem các món đang sẵn sàng
    if (!isStaffOrHigher) {
        filter.isAvailable = true;
    } else if (query.isAvailable !== undefined) {
        if (!['true', 'false'].includes(query.isAvailable)) {
            throw new BadRequestError({
                message: 'isAvailable phải là "true" hoặc "false".',
                code: K.CODE_INVALID_FORMAT
            });
        }
        filter.isAvailable = query.isAvailable === 'true';
    }

    if (query.category) {
        filter.category = query.category.trim();
    }

    if (query.isFeatured !== undefined) {
        filter.isFeatured = query.isFeatured === 'true';
    }

    // Lọc theo khoảng giá
    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
        filter.price = {};
        if (query.minPrice !== undefined && !isNaN(Number(query.minPrice))) {
            filter.price.$gte = Number(query.minPrice);
        }
        if (query.maxPrice !== undefined && !isNaN(Number(query.maxPrice))) {
            filter.price.$lte = Number(query.maxPrice);
        }
    }

    // Tìm kiếm theo tên hoặc mô tả
    if (query.search) {
        const keyword = query.search.trim().slice(0, 100);
        const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        filter.$or = [
            { name: { $regex: escaped, $options: 'i' } },
            { description: { $regex: escaped, $options: 'i' } }
        ];
    }

    // Sắp xếp
    let sortOptions = { category: 1, name: 1 };
    if (query.sortBy) {
        switch (query.sortBy) {
            case 'price_asc':
                sortOptions = { price: 1 };
                break;
            case 'price_desc':
                sortOptions = { price: -1 };
                break;
            case 'name_asc':
                sortOptions = { name: 1 };
                break;
            case 'name_desc':
                sortOptions = { name: -1 };
                break;
            case 'newest':
                sortOptions = { createdAt: -1 };
                break;
            default:
                sortOptions = { category: 1, name: 1 };
        }
    }

    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));

    const [items, total] = await Promise.all([
        Menu.find(filter)
            .sort(sortOptions)
            .skip((page - 1) * limit)
            .limit(limit),
        Menu.countDocuments(filter)
    ]);

    return {
        items,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    };
};

/**
 * Lấy danh sách tất cả các danh mục món ăn hiện có
 */
const getCategories = async () => {
    return await Menu.distinct('category', { isDeleted: false });
};

/**
 * Lấy chi tiết món ăn theo ID
 */
const getMenuById = async (id) => {
    validateId(id);

    const menu = await Menu.findOne({
        _id: id,
        isDeleted: false
    });

    if (!menu) {
        throw new NotFoundError({
            message: 'Không tìm thấy món ăn.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    return menu;
};

/**
 * Tạo mới món ăn
 */
const createMenu = async (data, user) => {
    checkManagePermission(user);

    const {
        name,
        description,
        price,
        discountPrice,
        unit,
        category,
        imageUrl,
        isFeatured,
        isAvailable
    } = data;

    if (!name || typeof name !== 'string' || !name.trim()) {
        throw new BadRequestError({
            message: 'Tên món ăn là bắt buộc.',
            code: K.CODE_MISSING_DATA
        });
    }

    if (!category || typeof category !== 'string' || !category.trim()) {
        throw new BadRequestError({
            message: 'Danh mục món ăn là bắt buộc.',
            code: K.CODE_MISSING_DATA
        });
    }

    if (
        price === undefined ||
        price === null ||
        price === '' ||
        !Number.isFinite(Number(price)) ||
        Number(price) < 0
    ) {
        throw new BadRequestError({
            message: 'Giá món ăn phải là số không âm.',
            code: K.CODE_INVALID_FORMAT
        });
    }

    if (discountPrice !== undefined && discountPrice !== null && discountPrice !== '') {
        if (!Number.isFinite(Number(discountPrice)) || Number(discountPrice) < 0) {
            throw new BadRequestError({
                message: 'Giá khuyến mãi phải là số không âm.',
                code: K.CODE_INVALID_FORMAT
            });
        }
        if (Number(discountPrice) > Number(price)) {
            throw new BadRequestError({
                message: 'Giá khuyến mãi không thể lớn hơn giá gốc.',
                code: K.CODE_INVALID_FORMAT
            });
        }
    }

    // Kiểm tra trùng tên trong cùng danh mục
    const existing = await Menu.findOne({
        name: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
        category: category.trim(),
        isDeleted: false
    });

    if (existing) {
        throw new ConflictError({
            message: `Món ăn "${name.trim()}" đã tồn tại trong danh mục "${category.trim()}".`,
            code: K.CODE_DATA_EXISTS
        });
    }

    return await Menu.create({
        name: name.trim(),
        description: description ? description.trim() : '',
        price: Number(price),
        discountPrice: discountPrice !== undefined && discountPrice !== null && discountPrice !== '' ? Number(discountPrice) : null,
        unit: unit ? unit.trim() : 'phần',
        category: category.trim(),
        imageUrl: imageUrl ? imageUrl.trim() : '',
        isFeatured: Boolean(isFeatured),
        isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true
    });
};

/**
 * Cập nhật thông tin món ăn
 */
const updateMenu = async (id, data, user) => {
    checkManagePermission(user);
    validateId(id);

    const menu = await Menu.findOne({ _id: id, isDeleted: false });
    if (!menu) {
        throw new NotFoundError({
            message: 'Không tìm thấy món ăn.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    const allowedFields = [
        'name',
        'description',
        'price',
        'discountPrice',
        'unit',
        'category',
        'imageUrl',
        'isFeatured',
        'isAvailable'
    ];

    const updateData = {};
    for (const field of allowedFields) {
        if (data[field] !== undefined) {
            updateData[field] = data[field];
        }
    }

    if (Object.keys(updateData).length === 0) {
        throw new BadRequestError({
            message: 'Không có trường hợp lệ nào để cập nhật.',
            code: K.CODE_MISSING_DATA
        });
    }

    if (updateData.name !== undefined) {
        if (typeof updateData.name !== 'string' || !updateData.name.trim()) {
            throw new BadRequestError({
                message: 'Tên món ăn không hợp lệ.',
                code: K.CODE_INVALID_FORMAT
            });
        }
        updateData.name = updateData.name.trim();
    }

    if (updateData.category !== undefined) {
        if (typeof updateData.category !== 'string' || !updateData.category.trim()) {
            throw new BadRequestError({
                message: 'Danh mục món ăn không hợp lệ.',
                code: K.CODE_INVALID_FORMAT
            });
        }
        updateData.category = updateData.category.trim();
    }

    const targetPrice = updateData.price !== undefined ? Number(updateData.price) : menu.price;
    if (updateData.price !== undefined) {
        if (!Number.isFinite(targetPrice) || targetPrice < 0) {
            throw new BadRequestError({
                message: 'Giá món ăn phải là số không âm.',
                code: K.CODE_INVALID_FORMAT
            });
        }
        updateData.price = targetPrice;
    }

    if (updateData.discountPrice !== undefined) {
        if (updateData.discountPrice !== null && updateData.discountPrice !== '') {
            const numDiscount = Number(updateData.discountPrice);
            if (!Number.isFinite(numDiscount) || numDiscount < 0) {
                throw new BadRequestError({
                    message: 'Giá khuyến mãi phải là số không âm.',
                    code: K.CODE_INVALID_FORMAT
                });
            }
            if (numDiscount > targetPrice) {
                throw new BadRequestError({
                    message: 'Giá khuyến mãi không thể lớn hơn giá gốc.',
                    code: K.CODE_INVALID_FORMAT
                });
            }
            updateData.discountPrice = numDiscount;
        } else {
            updateData.discountPrice = null;
        }
    }

    // Kiểm tra trùng tên khi đổi tên hoặc danh mục
    const checkName = updateData.name || menu.name;
    const checkCategory = updateData.category || menu.category;
    if (updateData.name || updateData.category) {
        const duplicate = await Menu.findOne({
            _id: { $ne: id },
            name: { $regex: new RegExp(`^${checkName}$`, 'i') },
            category: checkCategory,
            isDeleted: false
        });

        if (duplicate) {
            throw new ConflictError({
                message: `Món ăn "${checkName}" đã tồn tại trong danh mục "${checkCategory}".`,
                code: K.CODE_DATA_EXISTS
            });
        }
    }

    if (updateData.unit !== undefined) {
        updateData.unit = updateData.unit.trim();
    }

    const updatedMenu = await Menu.findOneAndUpdate(
        { _id: id, isDeleted: false },
        { $set: updateData },
        { new: true, runValidators: true }
    );

    return updatedMenu;
};

/**
 * Cập nhật trạng thái sẵn sàng (còn món / hết món)
 */
const updateMenuStatus = async (id, isAvailable, user) => {
    checkStatusPermission(user);
    validateId(id);

    if (typeof isAvailable !== 'boolean') {
        throw new BadRequestError({
            message: 'isAvailable phải là giá trị boolean (true hoặc false).',
            code: K.CODE_INVALID_FORMAT
        });
    }

    const menu = await Menu.findOneAndUpdate(
        { _id: id, isDeleted: false },
        { $set: { isAvailable } },
        { new: true }
    );

    if (!menu) {
        throw new NotFoundError({
            message: 'Không tìm thấy món ăn.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    return menu;
};

/**
 * Cập nhật trạng thái hàng loạt món ăn (hết món / còn món)
 */
const updateBulkStatus = async (ids, isAvailable, user) => {
    checkStatusPermission(user);

    if (!Array.isArray(ids) || ids.length === 0) {
        throw new BadRequestError({
            message: 'Danh sách ID món ăn không được rỗng.',
            code: K.CODE_MISSING_DATA
        });
    }

    if (typeof isAvailable !== 'boolean') {
        throw new BadRequestError({
            message: 'isAvailable phải là giá trị boolean (true hoặc false).',
            code: K.CODE_INVALID_FORMAT
        });
    }

    const validIds = ids.filter((id) => mongoose.Types.ObjectId.isValid(id));
    if (validIds.length === 0) {
        throw new BadRequestError({
            message: 'Không có ID món ăn nào hợp lệ.',
            code: K.CODE_INVALID_FORMAT
        });
    }

    const result = await Menu.updateMany(
        { _id: { $in: validIds }, isDeleted: false },
        { $set: { isAvailable } }
    );

    return {
        matchedCount: result.matchedCount,
        modifiedCount: result.modifiedCount
    };
};

/**
 * Xóa mềm món ăn
 */
const deleteMenu = async (id, user) => {
    checkManagePermission(user);
    validateId(id);

    const menu = await Menu.findOneAndUpdate(
        { _id: id, isDeleted: false },
        { $set: { isDeleted: true, isAvailable: false } },
        { new: true }
    );

    if (!menu) {
        throw new NotFoundError({
            message: 'Không tìm thấy món ăn.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    return menu;
};

/**
 * Khôi phục món ăn đã xóa
 */
const restoreMenu = async (id, user) => {
    checkManagePermission(user);
    validateId(id);

    const menu = await Menu.findOneAndUpdate(
        { _id: id, isDeleted: true },
        { $set: { isDeleted: false, isAvailable: true } },
        { new: true }
    );

    if (!menu) {
        throw new NotFoundError({
            message: 'Không tìm thấy món ăn trong danh sách đã xóa.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    return menu;
};

module.exports = {
    getMenus,
    getCategories,
    getMenuById,
    createMenu,
    updateMenu,
    updateMenuStatus,
    updateBulkStatus,
    deleteMenu,
    restoreMenu
};
