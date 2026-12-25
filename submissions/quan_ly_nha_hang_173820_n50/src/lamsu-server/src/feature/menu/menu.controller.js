const menuService = require('./menu.service');
const { SuccessResponse } = require('../../core/success.response');

const getMenus = async (req, res, next) => {
    try {
        const result = await menuService.getMenus(req.query, req.user);
        new SuccessResponse({
            message: 'Lấy danh sách món ăn thành công',
            data: result
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const getCategories = async (req, res, next) => {
    try {
        const categories = await menuService.getCategories();
        new SuccessResponse({
            message: 'Lấy danh sách danh mục món ăn thành công',
            data: categories
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const getMenuById = async (req, res, next) => {
    try {
        const menu = await menuService.getMenuById(req.params.id);
        new SuccessResponse({
            message: 'Lấy thông tin món ăn thành công',
            data: menu
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const createMenu = async (req, res, next) => {
    try {
        const menu = await menuService.createMenu(req.body, req.user);
        new SuccessResponse({
            message: 'Tạo món ăn thành công',
            data: menu
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const updateMenu = async (req, res, next) => {
    try {
        const menu = await menuService.updateMenu(req.params.id, req.body, req.user);
        new SuccessResponse({
            message: 'Cập nhật món ăn thành công',
            data: menu
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const updateMenuStatus = async (req, res, next) => {
    try {
        const menu = await menuService.updateMenuStatus(
            req.params.id,
            req.body.isAvailable,
            req.user
        );
        new SuccessResponse({
            message: 'Cập nhật trạng thái món ăn thành công',
            data: menu
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const updateBulkStatus = async (req, res, next) => {
    try {
        const result = await menuService.updateBulkStatus(
            req.body.ids,
            req.body.isAvailable,
            req.user
        );
        new SuccessResponse({
            message: 'Cập nhật trạng thái hàng loạt món ăn thành công',
            data: result
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const deleteMenu = async (req, res, next) => {
    try {
        const menu = await menuService.deleteMenu(req.params.id, req.user);
        new SuccessResponse({
            message: 'Xóa món ăn thành công',
            data: menu
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const restoreMenu = async (req, res, next) => {
    try {
        const menu = await menuService.restoreMenu(req.params.id, req.user);
        new SuccessResponse({
            message: 'Khôi phục món ăn thành công',
            data: menu
        }).send(res);
    } catch (error) {
        next(error);
    }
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
