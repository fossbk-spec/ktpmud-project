const auth = require('../feature/auth/auth.route');
const branch = require('../feature/branch/branch.route');
const staff = require('../feature/staff/staff.route');
const tableRoute = require('../feature/table/table.route');
const tableHistoryRoute = require('../feature/table/tablehistory.route');
const menuRouter = require('../feature/menu/menu.route');
const orderRouter = require('../feature/order/order.route');
const dashboardRouter = require('../feature/dashboard/dashboard.route');
const uploadRouter = require('../feature/upload/upload.route');

function route(app) {
    app.use('/api/auth', auth);
    app.use('/api/branch', branch);
    app.use('/api/staff', staff);
    app.use('/api/table', tableRoute);  
    app.use('/api/tablehistory', tableHistoryRoute);
    app.use('/api/menu', menuRouter);
    app.use('/api/order', orderRouter);
    app.use('/api/orders', orderRouter);
    app.use('/api/dashboard', dashboardRouter);
    app.use('/api/upload', uploadRouter);
}
module.exports = route;
