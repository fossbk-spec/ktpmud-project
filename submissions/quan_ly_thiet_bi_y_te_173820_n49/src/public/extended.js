// ============================================================
// MEMS EXTENDED HOSPITAL WORKFLOWS (keeping MEMS Pro UI intact)
// ============================================================

const DEPTS_LIST = [
  'Chẩn đoán hình ảnh',
  'Hồi sức tích cực (ICU)',
  'Phẫu thuật - Gây mê',
  'Xét nghiệm Trung tâm',
  'Cấp cứu A9',
  'Tim mạch Can thiệp'
];

let extState = {
  transfers: [],
  loans: [],
  disposals: [],
  pmPlans: [],
  warranties: [],
  compliance: [],
  stockTx: [],
  procurements: [],
  audits: [],
  partners: [],
  coldRooms: [],
  coldRoomItems: [],
  coldRoomLogs: []
};

let selectedColdRoomId = 'ALL';

let pmOnlyDue = false;
let importParsedRows = [];

const SUBTAB_GROUPS = {
  eq: ['list', 'transfers', 'loans', 'disposals'],
  mt: ['kanban', 'pm', 'warranty', 'compliance'],
  cs: ['stock', 'tx', 'procure'],
  rp: ['audits', 'stats', 'import'],
  us: ['accounts', 'approvals', 'partners']
};

function switchSubTab(group, activeKey) {
  const keys = SUBTAB_GROUPS[group] || [];
  keys.forEach(k => {
    const panel = document.getElementById(`${group}-sub-${k}`);
    const btn = document.getElementById(`subnav-${group}-${k}`);
    if (panel) panel.classList.toggle('hidden', k !== activeKey);
    if (btn) {
      if (k === activeKey) {
        btn.className = 'px-3.5 py-2 rounded-xl text-xs font-semibold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 transition';
      } else {
        btn.className = 'px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition';
      }
    }
  });
}

function openExtModal(titleHtml, bodyHtml) {
  document.getElementById('extModalTitle').innerHTML = titleHtml;
  document.getElementById('extModalBody').innerHTML = bodyHtml;
  openModal('extModal');
}

function statusPill(st) {
  const map = {
    PENDING: ['bg-amber-500/15 text-amber-400 border-amber-500/30', 'Chờ duyệt'],
    APPROVED: ['bg-cyan-500/15 text-cyan-400 border-cyan-500/30', 'Đã duyệt'],
    COMPLETED: ['bg-emerald-500/15 text-emerald-400 border-emerald-500/30', 'Hoàn tất'],
    REJECTED: ['bg-rose-500/15 text-rose-400 border-rose-500/30', 'Từ chối'],
    BORROWED: ['bg-purple-500/15 text-purple-400 border-purple-500/30', 'Đang mượn'],
    RETURNED: ['bg-emerald-500/15 text-emerald-400 border-emerald-500/30', 'Đã trả máy'],
    SCHEDULED: ['bg-cyan-500/15 text-cyan-400 border-cyan-500/30', 'Đã lập lịch'],
    IN_PROGRESS: ['bg-amber-500/15 text-amber-400 border-amber-500/30', 'Đang thực hiện'],
    ACTIVE: ['bg-emerald-500/15 text-emerald-400 border-emerald-500/30', 'Còn hiệu lực'],
    EXPIRED: ['bg-rose-500/15 text-rose-400 border-rose-500/30', 'Hết hạn'],
    PASS: ['bg-emerald-500/15 text-emerald-400 border-emerald-500/30', 'Đạt chuẩn'],
    FAIL: ['bg-rose-500/15 text-rose-400 border-rose-500/30', 'Không đạt']
  };
  const [cls, lbl] = map[st] || ['bg-slate-700 text-slate-300 border-slate-600', st];
  return `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${cls}">${lbl}</span>`;
}

function eqOptionsHtml(selectedId = '') {
  return equipmentList
    .filter(e => e.status !== 'DISPOSED')
    .map(e => `<option value="${escapeHtml(e.id)}" ${e.id === selectedId ? 'selected' : ''}>${escapeHtml(e.id)} - ${escapeHtml(e.name)} (${escapeHtml(e.dept)})</option>`)
    .join('');
}

function deptOptionsHtml(selected = '') {
  return DEPTS_LIST.map(d => `<option value="${escapeHtml(d)}" ${d === selected ? 'selected' : ''}>${escapeHtml(d)}</option>`).join('');
}

async function loadExtendedState() {
  if (!authToken) return;
  try {
    const data = await apiRequest('/extended-state');
    extState = {
      transfers: data.transfers || [],
      loans: data.loans || [],
      disposals: data.disposals || [],
      pmPlans: data.pmPlans || [],
      warranties: data.warranties || [],
      compliance: data.compliance || [],
      stockTx: data.stockTx || [],
      procurements: data.procurements || [],
      audits: data.audits || [],
      partners: data.partners || [],
      coldRooms: data.coldRooms || [],
      coldRoomItems: data.coldRoomItems || [],
      coldRoomLogs: data.coldRoomLogs || []
    };
  } catch (err) {
    console.error('Lỗi tải dữ liệu mở rộng:', err);
  }
}

function renderAllExtended() {
  const setCnt = (id, n) => { const el = document.getElementById(id); if (el) el.textContent = n; };
  setCnt('cnt-transfers', extState.transfers.length);
  setCnt('cnt-loans', extState.loans.length);
  setCnt('cnt-disposals', extState.disposals.length);
  setCnt('cnt-pm', extState.pmPlans.length);
  setCnt('cnt-warranty', extState.warranties.length);
  setCnt('cnt-compliance', extState.compliance.length);
  setCnt('cnt-stocktx', extState.stockTx.length);
  setCnt('cnt-procure', extState.procurements.length);
  setCnt('cnt-partners', extState.partners.length);

  const pendingApprovals =
    extState.transfers.filter(x => x.status === 'PENDING').length +
    extState.loans.filter(x => x.status === 'PENDING').length +
    extState.disposals.filter(x => x.status === 'PENDING').length +
    extState.procurements.filter(x => x.status === 'PENDING').length;
  setCnt('cnt-approvals', pendingApprovals);
  setCnt('dashPendingCount', pendingApprovals);

  renderTransfers();
  renderLoans();
  renderDisposals();
  renderPM();
  renderWarranties();
  renderCompliance();
  renderStockTx();
  renderProcurements();
  renderAudits();
  renderStatsReport();
  renderBulkImport();
  renderApprovalsCenter();
  renderPartners();
  renderColdStorage();
}

// ============================================================
// 1. HỒ SƠ CÁ NHÂN (Mục 2.2)
// ============================================================
function openProfileModal() {
  const meta = ROLE_META[currentRole] || ROLE_META.DOCTOR;
  openExtModal(
    '<i class="fa-solid fa-id-card text-cyan-400"></i> Hồ Sơ Cá Nhân',
    `<form onsubmit="saveMyProfile(event)" class="space-y-4">
      <div class="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
        <div><span class="text-slate-400">Tài khoản:</span> <strong class="font-mono text-cyan-400">@${escapeHtml(currentUsername)}</strong></div>
        <span class="px-2.5 py-0.5 rounded-full border ${meta.cls} font-semibold">${meta.label}</span>
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-400 mb-1">Họ tên hiển thị *</label>
        <input type="text" id="profDisplayName" required value="${escapeHtml(currentDisplayName)}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white outline-none focus:border-cyan-400">
      </div>
      <div class="pt-3 border-t border-slate-800 flex justify-between items-center">
        <button type="button" onclick="closeModal('extModal'); openChangePasswordModal();" class="text-xs text-cyan-400 hover:underline font-semibold"><i class="fa-solid fa-key mr-1"></i>Đổi mật khẩu</button>
        <div class="flex gap-2">
          <button type="button" onclick="closeModal('extModal')" class="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300">Đóng</button>
          <button type="submit" class="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold text-xs">Lưu thay đổi</button>
        </div>
      </div>
    </form>`
  );
}

async function saveMyProfile(e) {
  e.preventDefault();
  const displayName = document.getElementById('profDisplayName').value.trim();
  try {
    const res = await apiRequest('/auth/profile', { method: 'PUT', body: { displayName } });
    setCurrentUser(res.user);
    closeModal('extModal');
    showToast('Đã cập nhật hồ sơ cá nhân!', 'success');
  } catch (err) {
    showToast('Lỗi cập nhật hồ sơ: ' + err.message, 'error');
  }
}

// ============================================================
// 2. IN TEM QR HÀNG LOẠT THEO KHOA/PHÒNG (Mục 4.3)
// ============================================================
function openBatchQRModal() {
  const deptSel = document.getElementById('filterDept')?.value || 'ALL';
  const list = deptSel === 'ALL' ? equipmentList : equipmentList.filter(e => e.dept === deptSel);
  const cards = list.map(i => {
    const qr = `https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=${encodeURIComponent(`MEMS|${i.id}|${i.name}|${i.dept}`)}`;
    return `<div class="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-3">
      <div class="p-1.5 bg-white rounded-lg flex-shrink-0"><img src="${qr}" alt="QR" class="w-16 h-16"></div>
      <div class="min-w-0">
        <div class="font-mono text-xs font-bold text-cyan-400">${escapeHtml(i.id)}</div>
        <div class="text-xs font-semibold text-white truncate">${escapeHtml(i.name)}</div>
        <div class="text-[11px] text-slate-400 truncate">${escapeHtml(i.dept)}</div>
      </div>
    </div>`;
  }).join('');

  openExtModal(
    `<i class="fa-solid fa-qrcode text-cyan-400"></i> Tem Mã QR Theo Khoa/Phòng (${list.length} máy)`,
    `<div class="space-y-4">
      <p class="text-xs text-slate-400">Đang hiển thị tem QR theo bộ lọc khoa hiện tại: <strong class="text-cyan-400">${deptSel === 'ALL' ? 'Tất cả Khoa/Phòng' : escapeHtml(deptSel)}</strong>.</p>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">${cards || '<p class="text-xs text-slate-400">Không có thiết bị.</p>'}</div>
      <div class="pt-3 border-t border-slate-800 flex justify-end gap-2">
        <button onclick="window.print()" class="px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 text-xs font-semibold"><i class="fa-solid fa-print mr-1"></i>In tất cả tem QR</button>
        <button onclick="closeModal('extModal')" class="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300">Đóng</button>
      </div>
    </div>`
  );
}

// ============================================================
// 3. ĐIỀU CHUYỂN THIẾT BỊ (Mục 4.4)
// ============================================================
function renderTransfers() {
  const el = document.getElementById('eq-sub-transfers');
  if (!el) return;
  const canCreate = hasRole('DIRECTOR', 'MANAGER', 'DOCTOR');
  const rows = extState.transfers.map(t => {
    let actions = '';
    if (t.status === 'PENDING' && isDirector()) {
      actions = `<button onclick="updateTransferStatus(${t.id},'APPROVED')" class="px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-400 text-xs font-semibold">Duyệt</button>
                 <button onclick="updateTransferStatus(${t.id},'REJECTED')" class="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-400 text-xs font-semibold">Từ chối</button>`;
    } else if (t.status === 'APPROVED' && hasRole('DIRECTOR', 'MANAGER')) {
      actions = `<button onclick="updateTransferStatus(${t.id},'COMPLETED')" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 text-xs font-semibold">Hoàn tất bàn giao</button>`;
    }
    return `<tr class="hover:bg-slate-800/40">
      <td class="py-3 px-4 font-mono text-xs font-bold text-cyan-400">${escapeHtml(t.code)}</td>
      <td class="py-3 px-4"><div class="font-semibold text-xs dark:text-white">${escapeHtml(t.eqId)} - ${escapeHtml(t.eqName)}</div><div class="text-[11px] text-slate-400">${escapeHtml(t.reason)}</div></td>
      <td class="py-3 px-4 text-xs">${escapeHtml(t.fromDept)} <i class="fa-solid fa-arrow-right text-cyan-400 mx-1"></i> <strong>${escapeHtml(t.toDept)}</strong></td>
      <td class="py-3 px-4 text-xs text-slate-400">${escapeHtml(t.createdBy)}</td>
      <td class="py-3 px-4">${statusPill(t.status)}</td>
      <td class="py-3 px-4 text-right"><div class="flex justify-end gap-1.5">${actions || '<span class="text-xs text-slate-500">—</span>'}</div></td>
    </tr>`;
  }).join('');

  el.innerHTML = `
    <div class="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div><h3 class="font-bold text-base dark:text-white"><i class="fa-solid fa-right-left text-cyan-400 mr-2"></i>Điều Chuyển Thiết Bị Giữa Các Khoa/Phòng</h3><p class="text-xs text-slate-400">Luồng chuẩn: Lập phiếu → Giám đốc duyệt → Hoàn tất bàn giao (tự cập nhật khoa quản lý trong MySQL).</p></div>
      ${canCreate ? `<button onclick="openTransferModal()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold text-xs">+ Tạo Phiếu Điều Chuyển</button>` : ''}
    </div>
    <div class="glass-panel rounded-2xl overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left border-collapse">
      <thead><tr class="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400 bg-slate-900/60"><th class="py-3 px-4">Mã phiếu</th><th class="py-3 px-4">Thiết bị &amp; Lý do</th><th class="py-3 px-4">Bên giao → Bên nhận</th><th class="py-3 px-4">Người lập</th><th class="py-3 px-4">Trạng thái</th><th class="py-3 px-4 text-right">Thao tác</th></tr></thead>
      <tbody class="divide-y divide-slate-800/70">${rows || '<tr><td colspan="6" class="py-8 text-center text-xs text-slate-400">Chưa có phiếu điều chuyển nào.</td></tr>'}</tbody>
    </table></div></div>`;
}

function openTransferModal() {
  openExtModal(
    '<i class="fa-solid fa-right-left text-cyan-400"></i> Tạo Phiếu Điều Chuyển Thiết Bị',
    `<form onsubmit="submitTransfer(event)" class="space-y-4">
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Chọn thiết bị *</label><select id="trEqId" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white">${eqOptionsHtml()}</select></div>
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Khoa / Phòng nhận *</label><select id="trToDept" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white">${deptOptionsHtml()}</select></div>
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Lý do điều chuyển *</label><textarea id="trReason" required rows="3" placeholder="VD: Tăng cường máy thở cho Khoa Hồi sức tích cực..." class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></textarea></div>
      <div class="pt-3 border-t border-slate-800 flex justify-end gap-2">
        <button type="button" onclick="closeModal('extModal')" class="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300">Hủy</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold text-xs">Lưu &amp; Gửi duyệt</button>
      </div>
    </form>`
  );
}

async function submitTransfer(e) {
  e.preventDefault();
  try {
    const res = await apiRequest('/transfers', {
      method: 'POST',
      body: { eqId: document.getElementById('trEqId').value, toDept: document.getElementById('trToDept').value, reason: document.getElementById('trReason').value }
    });
    extState = res.extended;
    renderAllExtended();
    closeModal('extModal');
    showToast(res.message, 'success');
  } catch (err) { showToast(err.message, 'error'); }
}

async function updateTransferStatus(id, status) {
  let rejectReason = '';
  if (status === 'REJECTED') {
    rejectReason = prompt('Nhập lý do từ chối phiếu điều chuyển:');
    if (rejectReason === null) return;
  }
  try {
    const res = await apiRequest(`/transfers/${id}/status`, { method: 'PATCH', body: { status, rejectReason } });
    if (res.state) applyServerState(res.state);
    extState = res.extended;
    renderAll();
    showToast(res.message, 'success');
  } catch (err) { showToast(err.message, 'error'); }
}

// ============================================================
// 4. MƯỢN & TRẢ THIẾT BỊ (Mục 4.5)
// ============================================================
function renderLoans() {
  const el = document.getElementById('eq-sub-loans');
  if (!el) return;
  const canCreate = hasRole('DIRECTOR', 'MANAGER', 'DOCTOR');
  const rows = extState.loans.map(l => {
    let actions = '';
    if (l.status === 'PENDING' && hasRole('DIRECTOR', 'MANAGER')) {
      actions = `<button onclick="updateLoanStatus(${l.id},'BORROWED')" class="px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-400 text-xs font-semibold">Duyệt cho mượn</button>
                 <button onclick="updateLoanStatus(${l.id},'REJECTED')" class="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-400 text-xs font-semibold">Từ chối</button>`;
    } else if (l.status === 'BORROWED' && hasRole('DIRECTOR', 'MANAGER')) {
      actions = `<button onclick="updateLoanStatus(${l.id},'RETURNED')" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 text-xs font-semibold">Xác nhận trả máy</button>`;
    }
    return `<tr class="hover:bg-slate-800/40">
      <td class="py-3 px-4 font-mono text-xs font-bold text-cyan-400">${escapeHtml(l.code)}</td>
      <td class="py-3 px-4"><div class="font-semibold text-xs dark:text-white">${escapeHtml(l.eqId)} - ${escapeHtml(l.eqName)}</div><div class="text-[11px] text-slate-400">${escapeHtml(l.reason)}</div></td>
      <td class="py-3 px-4 text-xs">${escapeHtml(l.borrowerDept)} (${escapeHtml(l.borrowerName)})</td>
      <td class="py-3 px-4 font-mono text-xs text-slate-400">Hạn: ${escapeHtml(l.dueDate || '--')}${l.returnedDate ? `<br><span class="text-emerald-400">Trả: ${escapeHtml(l.returnedDate)}</span>` : ''}</td>
      <td class="py-3 px-4">${statusPill(l.status)}</td>
      <td class="py-3 px-4 text-right"><div class="flex justify-end gap-1.5">${actions || '<span class="text-xs text-slate-500">—</span>'}</div></td>
    </tr>`;
  }).join('');

  el.innerHTML = `
    <div class="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div><h3 class="font-bold text-base dark:text-white"><i class="fa-solid fa-hand-holding-medical text-purple-400 mr-2"></i>Quản Lý Mượn &amp; Trả Thiết Bị</h3><p class="text-xs text-slate-400">Theo dõi cho mượn máy có thời hạn giữa các khoa và xác nhận thu hồi đúng phiếu.</p></div>
      ${canCreate ? `<button onclick="openLoanModal()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 text-slate-950 font-bold text-xs">+ Tạo Phiếu Mượn</button>` : ''}
    </div>
    <div class="glass-panel rounded-2xl overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left border-collapse">
      <thead><tr class="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400 bg-slate-900/60"><th class="py-3 px-4">Mã phiếu</th><th class="py-3 px-4">Thiết bị &amp; Mục đích</th><th class="py-3 px-4">Khoa / Người mượn</th><th class="py-3 px-4">Thời hạn</th><th class="py-3 px-4">Trạng thái</th><th class="py-3 px-4 text-right">Thao tác</th></tr></thead>
      <tbody class="divide-y divide-slate-800/70">${rows || '<tr><td colspan="6" class="py-8 text-center text-xs text-slate-400">Chưa có phiếu mượn thiết bị nào.</td></tr>'}</tbody>
    </table></div></div>`;
}

function openLoanModal() {
  openExtModal(
    '<i class="fa-solid fa-hand-holding-medical text-purple-400"></i> Tạo Phiếu Mượn Thiết Bị',
    `<form onsubmit="submitLoan(event)" class="space-y-4">
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Chọn thiết bị *</label><select id="lnEqId" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white">${eqOptionsHtml()}</select></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Khoa mượn *</label><select id="lnDept" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white">${deptOptionsHtml(currentDepartment)}</select></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Hạn trả dự kiến *</label><input type="date" id="lnDue" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
      </div>
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Mục đích mượn *</label><input type="text" id="lnReason" required placeholder="VD: Phục vụ ca mổ cấp cứu..." class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
      <div class="pt-3 border-t border-slate-800 flex justify-end gap-2">
        <button type="button" onclick="closeModal('extModal')" class="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300">Hủy</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 text-slate-950 font-bold text-xs">Gửi duyệt mượn</button>
      </div>
    </form>`
  );
}

async function submitLoan(e) {
  e.preventDefault();
  try {
    const res = await apiRequest('/loans', {
      method: 'POST',
      body: { eqId: document.getElementById('lnEqId').value, borrowerDept: document.getElementById('lnDept').value, dueDate: document.getElementById('lnDue').value, reason: document.getElementById('lnReason').value }
    });
    extState = res.extended;
    renderAllExtended();
    closeModal('extModal');
    showToast(res.message, 'success');
  } catch (err) { showToast(err.message, 'error'); }
}

async function updateLoanStatus(id, status) {
  try {
    const res = await apiRequest(`/loans/${id}/status`, { method: 'PATCH', body: { status } });
    extState = res.extended;
    renderAllExtended();
    showToast(res.message, 'success');
  } catch (err) { showToast(err.message, 'error'); }
}

// ============================================================
// 5. THANH LÝ THIẾT BỊ (Mục 4.6)
// ============================================================
function renderDisposals() {
  const el = document.getElementById('eq-sub-disposals');
  if (!el) return;
  const canCreate = hasRole('DIRECTOR', 'MANAGER');
  const rows = extState.disposals.map(d => {
    let actions = '';
    if (d.status === 'PENDING' && isDirector()) {
      actions = `<button onclick="updateDisposalStatus(${d.id},'APPROVED')" class="px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-400 text-xs font-semibold">Phê duyệt</button>
                 <button onclick="updateDisposalStatus(${d.id},'REJECTED')" class="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-400 text-xs font-semibold">Từ chối</button>`;
    } else if (d.status === 'APPROVED' && isDirector()) {
      actions = `<button onclick="updateDisposalStatus(${d.id},'COMPLETED')" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 text-xs font-semibold">Hoàn tất thanh lý</button>`;
    }
    return `<tr class="hover:bg-slate-800/40">
      <td class="py-3 px-4 font-mono text-xs font-bold text-rose-400">${escapeHtml(d.code)}</td>
      <td class="py-3 px-4"><div class="font-semibold text-xs dark:text-white">${escapeHtml(d.eqId)} - ${escapeHtml(d.eqName)}</div><div class="text-[11px] text-slate-400">${escapeHtml(d.reason)}</div></td>
      <td class="py-3 px-4 font-mono text-xs">${canViewCosts() ? `${Number(d.recoveredValue || 0)} Tr ₫` : '<i class="fa-solid fa-lock text-[10px] mr-1"></i>Giám đốc'}</td>
      <td class="py-3 px-4 font-mono text-xs text-slate-400">${escapeHtml(d.disposalDate || '--')}</td>
      <td class="py-3 px-4">${statusPill(d.status)}</td>
      <td class="py-3 px-4 text-right"><div class="flex justify-end gap-1.5">${actions || '<span class="text-xs text-slate-500">—</span>'}</div></td>
    </tr>`;
  }).join('');

  el.innerHTML = `
    <div class="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div><h3 class="font-bold text-base dark:text-white"><i class="fa-solid fa-box-archive text-rose-400 mr-2"></i>Đề Nghị &amp; Hoàn Tất Thanh Lý Thiết Bị</h3><p class="text-xs text-slate-400">Tuân thủ quy chế: không xóa máy để thay thanh lý; sau khi hoàn tất, thiết bị chuyển sang trạng thái Đã thanh lý và lưu vết vĩnh viễn.</p></div>
      ${canCreate ? `<button onclick="openDisposalModal()" class="px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/30 font-bold text-xs">+ Lập Đề Nghị Thanh Lý</button>` : ''}
    </div>
    <div class="glass-panel rounded-2xl overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left border-collapse">
      <thead><tr class="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400 bg-slate-900/60"><th class="py-3 px-4">Mã phiếu</th><th class="py-3 px-4">Thiết bị &amp; Lý do</th><th class="py-3 px-4">Tiền thu hồi</th><th class="py-3 px-4">Ngày thanh lý</th><th class="py-3 px-4">Trạng thái</th><th class="py-3 px-4 text-right">Thao tác</th></tr></thead>
      <tbody class="divide-y divide-slate-800/70">${rows || '<tr><td colspan="6" class="py-8 text-center text-xs text-slate-400">Chưa có đề nghị thanh lý nào.</td></tr>'}</tbody>
    </table></div></div>`;
}

function openDisposalModal() {
  openExtModal(
    '<i class="fa-solid fa-box-archive text-rose-400"></i> Lập Đề Nghị Thanh Lý Thiết Bị',
    `<form onsubmit="submitDisposal(event)" class="space-y-4">
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Chọn thiết bị thanh lý *</label><select id="dpEqId" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white">${eqOptionsHtml()}</select></div>
      ${canViewCosts() ? `<div><label class="block text-xs font-semibold text-slate-400 mb-1">Giá trị thu hồi dự kiến (Triệu VNĐ)</label><input type="number" step="0.1" min="0" id="dpVal" value="0" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white"></div>` : ''}
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Lý do thanh lý *</label><textarea id="dpReason" required rows="3" placeholder="VD: Hết khấu hao, hỏng nặng không thể sửa chữa..." class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></textarea></div>
      <div class="pt-3 border-t border-slate-800 flex justify-end gap-2">
        <button type="button" onclick="closeModal('extModal')" class="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300">Hủy</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-rose-500 text-white font-bold text-xs">Trình duyệt thanh lý</button>
      </div>
    </form>`
  );
}

async function submitDisposal(e) {
  e.preventDefault();
  try {
    const res = await apiRequest('/disposals', {
      method: 'POST',
      body: { eqId: document.getElementById('dpEqId').value, reason: document.getElementById('dpReason').value, recoveredValue: document.getElementById('dpVal')?.value || 0 }
    });
    extState = res.extended;
    renderAllExtended();
    closeModal('extModal');
    showToast(res.message, 'success');
  } catch (err) { showToast(err.message, 'error'); }
}

async function updateDisposalStatus(id, status) {
  let recoveredValue;
  if (status === 'COMPLETED') {
    const v = prompt('Nhập số tiền thu hồi thực tế (Triệu VNĐ):', '0');
    if (v === null) return;
    recoveredValue = Number(v) || 0;
  }
  try {
    const res = await apiRequest(`/disposals/${id}/status`, { method: 'PATCH', body: { status, recoveredValue } });
    if (res.state) applyServerState(res.state);
    extState = res.extended;
    renderAll();
    showToast(res.message, 'success');
  } catch (err) { showToast(err.message, 'error'); }
}

// ============================================================
// 6. BẢO DƯỠNG ĐỊNH KỲ (01A / 01B / 02) (Mục 5.3)
// ============================================================
function renderPM() {
  const el = document.getElementById('mt-sub-pm');
  if (!el) return;
  const today = new Date().toISOString().slice(0, 10);
  const list = pmOnlyDue ? extState.pmPlans.filter(p => p.nextDueDate && p.nextDueDate <= today && p.status !== 'COMPLETED') : extState.pmPlans;

  const rows = list.map(p => {
    const due = p.nextDueDate && p.nextDueDate <= today && p.status !== 'COMPLETED';
    let actions = '';
    if (hasRole('DIRECTOR', 'ENGINEER')) {
      if (p.status === 'SCHEDULED') actions = `<button onclick="updatePMStatus(${p.id},'IN_PROGRESS')" class="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-400 text-xs font-semibold">02 · Bắt đầu</button>`;
      else if (p.status === 'IN_PROGRESS') actions = `<button onclick="updatePMStatus(${p.id},'COMPLETED')" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 text-xs font-semibold">Hoàn thành</button>`;
    }
    return `<tr class="hover:bg-slate-800/40">
      <td class="py-3 px-4 font-mono text-xs font-bold ${p.planType === '01B' ? 'text-amber-400' : 'text-cyan-400'}">${escapeHtml(p.code)}<div class="text-[10px] opacity-80">${p.planType === '01B' ? 'Yêu cầu Khoa' : `Chu kỳ ${p.cycleMonths} tháng`}</div></td>
      <td class="py-3 px-4"><div class="font-semibold text-xs dark:text-white">${escapeHtml(p.eqId)} - ${escapeHtml(p.eqName)}</div><div class="text-[11px] text-slate-400">${escapeHtml(p.checklist)}</div></td>
      <td class="py-3 px-4 font-mono text-xs ${due ? 'text-rose-400 font-bold' : 'text-slate-300'}">${escapeHtml(p.nextDueDate || '--')} ${due ? '⚠️ Đến hạn' : ''}</td>
      <td class="py-3 px-4">${statusPill(p.status)}</td>
      <td class="py-3 px-4 text-right">${actions || '<span class="text-xs text-slate-500">—</span>'}</td>
    </tr>`;
  }).join('');

  el.innerHTML = `
    <div class="glass-panel rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      <div><h3 class="font-bold text-base dark:text-white"><i class="fa-solid fa-calendar-check text-cyan-400 mr-2"></i>Bảo Dưỡng Định Kỳ (Quy trình 01A · 01B · 02)</h3><p class="text-xs text-slate-400">Khoa gửi yêu cầu (01B), Kỹ thuật lập kế hoạch chu kỳ (01A), và thực hiện bảo dưỡng đến hạn (02).</p></div>
      <div class="flex flex-wrap gap-2">
        <button onclick="openPMModal('01B')" class="px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 border border-amber-500/30 text-xs font-bold">01B · Khoa gửi yêu cầu</button>
        ${hasRole('DIRECTOR', 'MANAGER', 'ENGINEER') ? `<button onclick="openPMModal('01A')" class="px-3 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-400 border border-cyan-500/30 text-xs font-bold">01A · Lập kế hoạch định kỳ</button>` : ''}
        <button onclick="pmOnlyDue=!pmOnlyDue; renderPM();" class="px-3 py-2 rounded-xl ${pmOnlyDue ? 'bg-rose-500 text-white' : 'bg-slate-800 text-slate-300'} text-xs font-bold">02 · ${pmOnlyDue ? 'Đang lọc đến hạn' : 'Chỉ kế hoạch đến hạn'}</button>
      </div>
    </div>
    <div class="glass-panel rounded-2xl overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left border-collapse">
      <thead><tr class="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400 bg-slate-900/60"><th class="py-3 px-4">Mã / Loại</th><th class="py-3 px-4">Thiết bị &amp; Hạng mục kiểm tra</th><th class="py-3 px-4">Ngày đến hạn</th><th class="py-3 px-4">Trạng thái</th><th class="py-3 px-4 text-right">Thao tác</th></tr></thead>
      <tbody class="divide-y divide-slate-800/70">${rows || '<tr><td colspan="5" class="py-8 text-center text-xs text-slate-400">Chưa có kế hoạch/yêu cầu bảo dưỡng nào.</td></tr>'}</tbody>
    </table></div></div>`;
}

function openPMModal(planType) {
  openExtModal(
    `<i class="fa-solid fa-calendar-check text-cyan-400"></i> ${planType === '01B' ? '01B · Khoa Gửi Yêu Cầu Bảo Trì' : '01A · Lập Kế Hoạch Bảo Dưỡng Định Kỳ'}`,
    `<form onsubmit="submitPM(event,'${planType}')" class="space-y-4">
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Thiết bị *</label><select id="pmEqId" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white">${eqOptionsHtml()}</select></div>
      <div class="grid grid-cols-2 gap-3">
        ${planType === '01A' ? `<div><label class="block text-xs font-semibold text-slate-400 mb-1">Chu kỳ (tháng)</label><input type="number" id="pmCycle" min="1" max="36" value="6" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white"></div>` : '<input type="hidden" id="pmCycle" value="6">'}
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Ngày dự kiến thực hiện *</label><input type="date" id="pmDue" required value="${new Date().toISOString().slice(0, 10)}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
      </div>
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Nội dung / Các bước kiểm tra *</label><textarea id="pmChecklist" required rows="3" placeholder="VD: Vệ sinh lọc gió, kiểm tra nguồn điện, hiệu chuẩn cảm biến..." class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></textarea></div>
      <div class="pt-3 border-t border-slate-800 flex justify-end gap-2">
        <button type="button" onclick="closeModal('extModal')" class="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300">Hủy</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold text-xs">Lưu vào MySQL</button>
      </div>
    </form>`
  );
}

async function submitPM(e, planType) {
  e.preventDefault();
  try {
    const res = await apiRequest('/pm-plans', {
      method: 'POST',
      body: { planType, eqId: document.getElementById('pmEqId').value, cycleMonths: document.getElementById('pmCycle').value, nextDueDate: document.getElementById('pmDue').value, checklist: document.getElementById('pmChecklist').value }
    });
    extState = res.extended;
    renderAllExtended();
    closeModal('extModal');
    showToast(res.message, 'success');
  } catch (err) { showToast(err.message, 'error'); }
}

async function updatePMStatus(id, status) {
  let resultNote = '';
  if (status === 'COMPLETED') {
    resultNote = prompt('Nhập kết quả bảo dưỡng:', 'Đã hoàn thành bảo dưỡng đạt chuẩn');
    if (resultNote === null) return;
  }
  try {
    const res = await apiRequest(`/pm-plans/${id}/status`, { method: 'PATCH', body: { status, resultNote } });
    if (res.state) applyServerState(res.state);
    extState = res.extended;
    renderAll();
    showToast(res.message, 'success');
  } catch (err) { showToast(err.message, 'error'); }
}

// ============================================================
// 7. QUẢN LÝ BẢO HÀNH (Mục 5.4)
// ============================================================
function renderWarranties() {
  const el = document.getElementById('mt-sub-warranty');
  if (!el) return;
  const canCreate = hasRole('DIRECTOR', 'MANAGER', 'ENGINEER');
  const rows = extState.warranties.map(w => `
    <tr class="hover:bg-slate-800/40">
      <td class="py-3 px-4"><div class="font-mono text-xs font-bold text-cyan-400">${escapeHtml(w.eqId)}</div><div class="text-xs font-semibold dark:text-white">${escapeHtml(w.eqName)}</div></td>
      <td class="py-3 px-4 text-xs">${escapeHtml(w.provider)}</td>
      <td class="py-3 px-4 font-mono text-xs">${escapeHtml(w.startDate || '--')} → <strong>${escapeHtml(w.endDate || '--')}</strong></td>
      <td class="py-3 px-4 text-xs text-slate-400">${escapeHtml(w.claimNote || '—')} ${w.documentRef ? `<span class="font-mono text-cyan-400">[${escapeHtml(w.documentRef)}]</span>` : ''}</td>
      <td class="py-3 px-4">${statusPill(w.status)}</td>
    </tr>`).join('');

  el.innerHTML = `
    <div class="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div><h3 class="font-bold text-base dark:text-white"><i class="fa-solid fa-shield-halved text-emerald-400 mr-2"></i>Quản Lý Bảo Hành Thiết Bị</h3><p class="text-xs text-slate-400">Theo dõi thời hạn bảo hành hãng và ghi nhận các đợt bảo hành kèm số chứng từ.</p></div>
      ${canCreate ? `<button onclick="openWarrantyModal()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-bold text-xs">+ Ghi Nhận Đợt Bảo Hành</button>` : ''}
    </div>
    <div class="glass-panel rounded-2xl overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left border-collapse">
      <thead><tr class="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400 bg-slate-900/60"><th class="py-3 px-4">Thiết bị</th><th class="py-3 px-4">Đơn vị bảo hành</th><th class="py-3 px-4">Hiệu lực</th><th class="py-3 px-4">Nội dung &amp; Chứng từ</th><th class="py-3 px-4">Trạng thái</th></tr></thead>
      <tbody class="divide-y divide-slate-800/70">${rows || '<tr><td colspan="5" class="py-8 text-center text-xs text-slate-400">Chưa có hồ sơ bảo hành nào.</td></tr>'}</tbody>
    </table></div></div>`;
}

function openWarrantyModal() {
  openExtModal(
    '<i class="fa-solid fa-shield-halved text-emerald-400"></i> Ghi Nhận Bảo Hành Thiết Bị',
    `<form onsubmit="submitWarranty(event)" class="space-y-4">
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Thiết bị *</label><select id="wrEqId" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white">${eqOptionsHtml()}</select></div>
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Đơn vị / Hãng bảo hành *</label><input type="text" id="wrProvider" required placeholder="VD: Siemens Healthineers VN" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Ngày bắt đầu</label><input type="date" id="wrStart" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Ngày hết hạn *</label><input type="date" id="wrEnd" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Số chứng từ / Biên bản</label><input type="text" id="wrDoc" placeholder="VD: BB-BH-2026-01" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white"></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Ghi chú đợt bảo hành</label><input type="text" id="wrNote" placeholder="VD: Thay mạch nguồn miễn phí" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
      </div>
      <div class="pt-3 border-t border-slate-800 flex justify-end gap-2">
        <button type="button" onclick="closeModal('extModal')" class="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300">Hủy</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-bold text-xs">Lưu bảo hành</button>
      </div>
    </form>`
  );
}

async function submitWarranty(e) {
  e.preventDefault();
  try {
    const res = await apiRequest('/warranties', {
      method: 'POST',
      body: { eqId: document.getElementById('wrEqId').value, provider: document.getElementById('wrProvider').value, startDate: document.getElementById('wrStart').value, endDate: document.getElementById('wrEnd').value, documentRef: document.getElementById('wrDoc').value, claimNote: document.getElementById('wrNote').value }
    });
    extState = res.extended;
    renderAllExtended();
    closeModal('extModal');
    showToast(res.message, 'success');
  } catch (err) { showToast(err.message, 'error'); }
}

// ============================================================
// 8. KIỂM ĐỊNH, KIỂM XẠ, NGOẠI KIỂM, GIẤY PHÉP BỨC XẠ (Mục 5.5)
// ============================================================
const COMP_TYPE_LABELS = {
  CALIBRATION: 'Kiểm định / Hiệu chuẩn',
  RADIATION: 'Kiểm xạ an toàn',
  ROOM_ENV: 'KĐ Môi trường phòng',
  EQA: 'Ngoại kiểm (EQA)',
  LICENSE: 'Giấy phép bức xạ'
};

function renderCompliance() {
  const el = document.getElementById('mt-sub-compliance');
  if (!el) return;
  const canCreate = hasRole('DIRECTOR', 'MANAGER', 'ENGINEER');
  const todayMs = Date.now();
  const rows = extState.compliance.map(c => {
    const daysLeft = c.expiryDate ? Math.ceil((new Date(c.expiryDate) - todayMs) / 86400000) : 999;
    const warn = daysLeft <= 30 ? `<span class="text-rose-400 font-bold ml-1">(${daysLeft < 0 ? 'Quá hạn' : `Còn ${daysLeft} ngày`})</span>` : '';
    return `<tr class="hover:bg-slate-800/40">
      <td class="py-3 px-4 text-xs font-semibold text-cyan-400">${escapeHtml(COMP_TYPE_LABELS[c.recordType] || c.recordType)}</td>
      <td class="py-3 px-4"><div class="font-semibold text-xs dark:text-white">${escapeHtml(c.eqId)} - ${escapeHtml(c.eqName)}</div><div class="text-[11px] text-slate-400">${escapeHtml(c.agency || '')} ${c.certificateNo ? `• Số GCN: ${escapeHtml(c.certificateNo)}` : ''}</div></td>
      <td class="py-3 px-4 font-mono text-xs">${escapeHtml(c.performedDate || '--')} → <strong>${escapeHtml(c.expiryDate || '--')}</strong>${warn}</td>
      <td class="py-3 px-4">${statusPill(c.result)}</td>
    </tr>`;
  }).join('');

  el.innerHTML = `
    <div class="glass-panel rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      <div><h3 class="font-bold text-base dark:text-white"><i class="fa-solid fa-radiation text-amber-400 mr-2"></i>Kiểm Định, Kiểm Xạ, Ngoại Kiểm &amp; Giấy Phép Bức Xạ</h3><p class="text-xs text-slate-400">Ghi nhận biên bản trực tiếp, gia hạn giấy phép bức xạ và gửi thông báo nhắc hạn tự động.</p></div>
      ${canCreate ? `<div class="flex flex-wrap gap-2">
        <button onclick="sendComplianceReminder()" class="px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 text-xs font-bold"><i class="fa-solid fa-bell mr-1"></i>Gửi Nhắc Hạn</button>
        <button onclick="openComplianceModal()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold text-xs">+ Ghi Nhận Biên Bản / Gia Hạn</button>
      </div>` : ''}
    </div>
    <div class="glass-panel rounded-2xl overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left border-collapse">
      <thead><tr class="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400 bg-slate-900/60"><th class="py-3 px-4">Loại hồ sơ</th><th class="py-3 px-4">Thiết bị &amp; Đơn vị thực hiện</th><th class="py-3 px-4">Ngày thực hiện → Hết hạn</th><th class="py-3 px-4">Kết quả</th></tr></thead>
      <tbody class="divide-y divide-slate-800/70">${rows || '<tr><td colspan="4" class="py-8 text-center text-xs text-slate-400">Chưa có biên bản kiểm định / giấy phép nào.</td></tr>'}</tbody>
    </table></div></div>`;
}

function openComplianceModal() {
  openExtModal(
    '<i class="fa-solid fa-radiation text-amber-400"></i> Ghi Nhận Biên Bản Kiểm Định / Giấy Phép',
    `<form onsubmit="submitCompliance(event)" class="space-y-4">
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Loại hồ sơ *</label><select id="cpType" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white">
          <option value="CALIBRATION">Kiểm định / Hiệu chuẩn</option>
          <option value="RADIATION">Kiểm xạ an toàn</option>
          <option value="ROOM_ENV">KĐ Môi trường phòng</option>
          <option value="EQA">Ngoại kiểm (EQA)</option>
          <option value="LICENSE">Gia hạn Giấy phép bức xạ</option>
        </select></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Kết quả</label><select id="cpResult" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"><option value="PASS">Đạt chuẩn (PASS)</option><option value="FAIL">Không đạt (FAIL)</option></select></div>
      </div>
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Thiết bị *</label><select id="cpEqId" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white">${eqOptionsHtml()}</select></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Ngày thực hiện</label><input type="date" id="cpPerf" value="${new Date().toISOString().slice(0, 10)}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Ngày hết hạn / KĐ lại *</label><input type="date" id="cpExp" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Đơn vị thực hiện</label><input type="text" id="cpAgency" placeholder="VD: Viện TTB & CTYT" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Số giấy chứng nhận</label><input type="text" id="cpCert" placeholder="VD: GCN-2026-889" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white"></div>
      </div>
      <div class="pt-3 border-t border-slate-800 flex justify-end gap-2">
        <button type="button" onclick="closeModal('extModal')" class="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300">Hủy</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold text-xs">Lưu biên bản</button>
      </div>
    </form>`
  );
}

async function submitCompliance(e) {
  e.preventDefault();
  try {
    const res = await apiRequest('/compliance', {
      method: 'POST',
      body: { recordType: document.getElementById('cpType').value, result: document.getElementById('cpResult').value, eqId: document.getElementById('cpEqId').value, performedDate: document.getElementById('cpPerf').value, expiryDate: document.getElementById('cpExp').value, agency: document.getElementById('cpAgency').value, certificateNo: document.getElementById('cpCert').value }
    });
    if (res.state) applyServerState(res.state);
    extState = res.extended;
    renderAll();
    closeModal('extModal');
    showToast(res.message, 'success');
  } catch (err) { showToast(err.message, 'error'); }
}

async function sendComplianceReminder() {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() + 45);
  const cutoffStr = cutoff.toISOString().slice(0, 10);
  const dueEq = equipmentList.filter(e => e.nextCalib && e.nextCalib <= cutoffStr);
  if (!confirm(`Xem trước: Phát hiện ${dueEq.length} thiết bị sắp/quá hạn kiểm định trong 45 ngày tới (${dueEq.map(x => x.id).join(', ') || 'không có'}). Xác nhận gửi thông báo nhắc hạn?`)) return;
  try {
    const res = await apiRequest('/compliance/remind', { method: 'POST', body: { count: dueEq.length, summary: dueEq.map(x => x.id).join(', ') } });
    if (res.state) applyServerState(res.state);
    renderLogs();
    showToast(res.message, 'success');
  } catch (err) { showToast(err.message, 'error'); }
}

// ============================================================
// 9. DANH MỤC VẬT TƯ, PHIẾU KHO & MUA SẮM (Mục 6.1, 6.2, 6.3)
// ============================================================
function openNewConsumableModal() {
  openExtModal(
    '<i class="fa-solid fa-boxes-stacked text-cyan-400"></i> Khai Báo Danh Mục Vật Tư Mới',
    `<form onsubmit="submitNewConsumable(event)" class="space-y-4">
      <p class="text-xs text-slate-400">Theo quy trình kho: bước này khai báo mã &amp; tên vật tư (tồn ban đầu = 0), sau đó lập <strong>Phiếu nhập kho</strong> theo lô/hạn dùng.</p>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Mã vật tư *</label><input type="text" id="ncId" required value="CS-${String(consumables.length + 1).padStart(2, '0')}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white"></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Nhóm vật tư</label><input type="text" id="ncCat" value="Vật tư y tế" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
      </div>
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Tên vật tư *</label><input type="text" id="ncName" required placeholder="VD: Dây đo điện tim 5 cực..." class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
      <div class="grid grid-cols-3 gap-3">
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Đơn vị</label><input type="text" id="ncUnit" value="Bộ" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Định mức tối thiểu</label><input type="number" id="ncMin" min="1" value="10" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white"></div>
        ${canViewCosts() ? `<div><label class="block text-xs font-semibold text-slate-400 mb-1">Đơn giá (Tr ₫)</label><input type="number" step="0.01" id="ncPrice" value="0.5" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white"></div>` : ''}
      </div>
      <div class="pt-3 border-t border-slate-800 flex justify-end gap-2">
        <button type="button" onclick="closeModal('extModal')" class="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300">Hủy</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold text-xs">Tạo danh mục</button>
      </div>
    </form>`
  );
}

async function submitNewConsumable(e) {
  e.preventDefault();
  try {
    const res = await apiRequest('/consumables', {
      method: 'POST',
      body: { id: document.getElementById('ncId').value, category: document.getElementById('ncCat').value, name: document.getElementById('ncName').value, unit: document.getElementById('ncUnit').value, minThreshold: document.getElementById('ncMin').value, price: document.getElementById('ncPrice')?.value || 0 }
    });
    applyServerState(res.state);
    renderAll();
    closeModal('extModal');
    showToast(res.message, 'success');
  } catch (err) { showToast(err.message, 'error'); }
}

function openStockTxModal(defaultType = 'IN') {
  const opts = consumables.map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.id)} - ${escapeHtml(c.name)} (Tồn: ${c.stock} ${escapeHtml(c.unit)})</option>`).join('');
  const typeOpts = isEngineer()
    ? '<option value="OUT">Xuất kho linh kiện sửa chữa</option>'
    : `<option value="IN" ${defaultType === 'IN' ? 'selected' : ''}>Nhập kho theo phiếu (Lô / Hạn dùng)</option>
       <option value="OUT" ${defaultType === 'OUT' ? 'selected' : ''}>Xuất kho</option>
       <option value="TRANSFER">Chuyển kho</option>
       <option value="ADJUST">Điều chỉnh tồn kho</option>`;
  openExtModal(
    '<i class="fa-solid fa-file-import text-amber-400"></i> Lập Phiếu Nhập / Xuất / Chuyển Kho',
    `<form onsubmit="submitStockTx(event)" class="space-y-4">
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Loại phiếu *</label><select id="txType" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white">${typeOpts}</select></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Kho lưu trữ</label><input type="text" id="txWh" value="Kho Trung tâm TBYT" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
      </div>
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Vật tư *</label><select id="txCsId" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white">${opts}</select></div>
      <div class="grid grid-cols-3 gap-3">
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Số lượng *</label><input type="number" id="txQty" required min="1" value="10" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white"></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Số lô (Lot)</label><input type="text" id="txLot" placeholder="LOT-2612" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white"></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Hạn dùng</label><input type="date" id="txExp" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
      </div>
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Lý do / Ghi chú</label><input type="text" id="txReason" placeholder="VD: Nhập lô mới từ nhà cung cấp / Xuất thay cho máy thở ICU" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
      <div class="pt-3 border-t border-slate-800 flex justify-end gap-2">
        <button type="button" onclick="closeModal('extModal')" class="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300">Hủy</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold text-xs">Lưu &amp; Xác nhận phiếu</button>
      </div>
    </form>`
  );
}

async function submitStockTx(e) {
  e.preventDefault();
  try {
    const res = await apiRequest('/stock-transactions', {
      method: 'POST',
      body: { txType: document.getElementById('txType').value, warehouse: document.getElementById('txWh').value, consumableId: document.getElementById('txCsId').value, quantity: document.getElementById('txQty').value, lotNumber: document.getElementById('txLot').value, expiryDate: document.getElementById('txExp').value, reason: document.getElementById('txReason').value }
    });
    if (res.state) applyServerState(res.state);
    extState = res.extended;
    renderAll();
    closeModal('extModal');
    showToast(res.message, 'success');
  } catch (err) { showToast(err.message, 'error'); }
}

function renderStockTx() {
  const el = document.getElementById('cs-sub-tx');
  if (!el) return;
  const rows = extState.stockTx.map(t => `
    <tr class="hover:bg-slate-800/40">
      <td class="py-3 px-4 font-mono text-xs font-bold text-cyan-400">${escapeHtml(t.code)}</td>
      <td class="py-3 px-4 text-xs font-bold ${t.txType === 'IN' ? 'text-emerald-400' : t.txType === 'OUT' ? 'text-rose-400' : 'text-amber-400'}">${escapeHtml(t.txType)}</td>
      <td class="py-3 px-4 text-xs"><strong class="dark:text-white">${escapeHtml(t.consumableName)}</strong> <span class="font-mono text-cyan-400">x${t.quantity}</span><div class="text-[11px] text-slate-400">${escapeHtml(t.reason || '')}</div></td>
      <td class="py-3 px-4 font-mono text-xs text-slate-400">${escapeHtml(t.lotNumber || '--')} / ${escapeHtml(t.expiryDate || '--')}</td>
      <td class="py-3 px-4 text-xs text-slate-400">${escapeHtml(t.createdBy)}</td>
    </tr>`).join('');

  el.innerHTML = `
    <div class="glass-panel rounded-2xl p-5 flex justify-between items-center">
      <div><h3 class="font-bold text-base dark:text-white"><i class="fa-solid fa-file-invoice text-amber-400 mr-2"></i>Lịch Sử Phiếu Nhập / Xuất / Chuyển Kho</h3><p class="text-xs text-slate-400">Lưu vết đầy đủ số lô, hạn dùng và người thực hiện.</p></div>
      ${hasRole('DIRECTOR', 'MANAGER', 'ENGINEER') ? `<button onclick="openStockTxModal('IN')" class="px-4 py-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 font-bold text-xs">+ Lập Phiếu Kho</button>` : ''}
    </div>
    <div class="glass-panel rounded-2xl overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left border-collapse">
      <thead><tr class="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400 bg-slate-900/60"><th class="py-3 px-4">Mã phiếu</th><th class="py-3 px-4">Loại</th><th class="py-3 px-4">Vật tư &amp; SL</th><th class="py-3 px-4">Số lô / Hạn dùng</th><th class="py-3 px-4">Người lập</th></tr></thead>
      <tbody class="divide-y divide-slate-800/70">${rows || '<tr><td colspan="5" class="py-8 text-center text-xs text-slate-400">Chưa có giao dịch kho nào.</td></tr>'}</tbody>
    </table></div></div>`;
}

function renderProcurements() {
  const el = document.getElementById('cs-sub-procure');
  if (!el) return;
  const rows = extState.procurements.map(p => {
    const actions = (p.status === 'PENDING' && isDirector())
      ? `<button onclick="updateProcurementStatus(${p.id},'APPROVED')" class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 text-xs font-semibold">Phê duyệt</button>
         <button onclick="updateProcurementStatus(${p.id},'REJECTED')" class="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-400 text-xs font-semibold">Từ chối</button>`
      : '<span class="text-xs text-slate-500">—</span>';
    return `<tr class="hover:bg-slate-800/40">
      <td class="py-3 px-4 font-mono text-xs font-bold text-cyan-400">${escapeHtml(p.code)}</td>
      <td class="py-3 px-4"><div class="font-semibold text-xs dark:text-white">${escapeHtml(p.itemName)} <span class="text-cyan-400 font-mono">x${p.quantity}</span></div><div class="text-[11px] text-slate-400">${escapeHtml(p.dept)} • ${escapeHtml(p.reason)}</div></td>
      <td class="py-3 px-4 font-mono text-xs">${canViewCosts() ? `${Number(p.estimatedCost || 0)} Tr ₫` : '<i class="fa-solid fa-lock text-[10px] mr-1"></i>Giám đốc'}</td>
      <td class="py-3 px-4">${statusPill(p.status)}</td>
      <td class="py-3 px-4 text-right"><div class="flex justify-end gap-1.5">${actions}</div></td>
    </tr>`;
  }).join('');

  el.innerHTML = `
    <div class="glass-panel rounded-2xl p-5 flex justify-between items-center">
      <div><h3 class="font-bold text-base dark:text-white"><i class="fa-solid fa-cart-shopping text-cyan-400 mr-2"></i>Đề Xuất Mua Sắm Thiết Bị / Vật Tư</h3><p class="text-xs text-slate-400">Khoa phòng &amp; Phòng Vật tư gửi đề xuất; Ban Giám đốc xem xét dự toán và phê duyệt.</p></div>
      <button onclick="openProcurementModal()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold text-xs">+ Tạo Đề Xuất Mua Sắm</button>
    </div>
    <div class="glass-panel rounded-2xl overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left border-collapse">
      <thead><tr class="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400 bg-slate-900/60"><th class="py-3 px-4">Mã phiếu</th><th class="py-3 px-4">Hạng mục &amp; Lý do</th><th class="py-3 px-4">Dự toán</th><th class="py-3 px-4">Trạng thái</th><th class="py-3 px-4 text-right">Phê duyệt</th></tr></thead>
      <tbody class="divide-y divide-slate-800/70">${rows || '<tr><td colspan="5" class="py-8 text-center text-xs text-slate-400">Chưa có đề xuất mua sắm nào.</td></tr>'}</tbody>
    </table></div></div>`;
}

function openProcurementModal() {
  openExtModal(
    '<i class="fa-solid fa-cart-shopping text-cyan-400"></i> Tạo Đề Xuất Mua Sắm',
    `<form onsubmit="submitProcurement(event)" class="space-y-4">
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Loại đề xuất</label><select id="prType" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"><option value="EQUIPMENT">Thiết bị y tế</option><option value="CONSUMABLE">Vật tư tiêu hao</option></select></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Khoa đề xuất</label><select id="prDept" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white">${deptOptionsHtml(currentDepartment)}</select></div>
      </div>
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Tên thiết bị / vật tư cần mua *</label><input type="text" id="prName" required placeholder="VD: Monitor theo dõi bệnh nhân 5 thông số" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Số lượng *</label><input type="number" id="prQty" required min="1" value="1" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white"></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Dự toán (Triệu VNĐ)</label><input type="number" step="0.1" id="prCost" min="0" value="0" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white"></div>
      </div>
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Lý do mua sắm *</label><textarea id="prReason" required rows="2" placeholder="VD: Bổ sung cho giường bệnh hồi sức mới..." class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></textarea></div>
      <div class="pt-3 border-t border-slate-800 flex justify-end gap-2">
        <button type="button" onclick="closeModal('extModal')" class="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300">Hủy</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold text-xs">Gửi duyệt Giám đốc</button>
      </div>
    </form>`
  );
}

async function submitProcurement(e) {
  e.preventDefault();
  try {
    const res = await apiRequest('/procurements', {
      method: 'POST',
      body: { itemType: document.getElementById('prType').value, dept: document.getElementById('prDept').value, itemName: document.getElementById('prName').value, quantity: document.getElementById('prQty').value, estimatedCost: document.getElementById('prCost').value, reason: document.getElementById('prReason').value }
    });
    extState = res.extended;
    renderAllExtended();
    closeModal('extModal');
    showToast(res.message, 'success');
  } catch (err) { showToast(err.message, 'error'); }
}

async function updateProcurementStatus(id, status) {
  let rejectReason = '';
  if (status === 'REJECTED') {
    rejectReason = prompt('Nhập lý do từ chối đề xuất mua sắm:');
    if (rejectReason === null) return;
  }
  try {
    const res = await apiRequest(`/procurements/${id}/status`, { method: 'PATCH', body: { status, rejectReason } });
    extState = res.extended;
    renderAllExtended();
    showToast(res.message, 'success');
  } catch (err) { showToast(err.message, 'error'); }
}

// ============================================================
// 10. KIỂM KÊ ĐỊNH KỲ (Mục 6.4)
// ============================================================
function renderAudits() {
  const el = document.getElementById('rp-sub-audits');
  if (!el) return;
  const canCreate = hasRole('DIRECTOR', 'MANAGER');
  const cards = extState.audits.map(a => {
    const diffCount = (a.items || []).filter(i => Number(i.actual) !== Number(i.expected)).length;
    return `<div class="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <div class="flex items-center gap-2"><span class="font-mono text-xs font-bold text-cyan-400">${escapeHtml(a.code)}</span>${statusPill(a.status)}</div>
        <h4 class="font-bold text-sm dark:text-white mt-1">${escapeHtml(a.title)}</h4>
        <p class="text-xs text-slate-400">Đối tượng: ${a.auditType === 'CONSUMABLES' ? 'Vật tư tiêu hao' : 'Thiết bị & TSC'} • ${a.items.length} hạng mục • Chênh lệch: <strong class="${diffCount ? 'text-rose-400' : 'text-emerald-400'}">${diffCount}</strong></p>
      </div>
      <button onclick="openAuditDetailModal(${a.id})" class="px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-400 border border-cyan-500/30 text-xs font-semibold">${a.status === 'COMPLETED' ? 'Xem biên bản' : 'Nhập thực đếm →'}</button>
    </div>`;
  }).join('');

  el.innerHTML = `
    <div class="glass-panel rounded-2xl p-5 flex justify-between items-center">
      <div><h3 class="font-bold text-base dark:text-white"><i class="fa-solid fa-clipboard-list text-emerald-400 mr-2"></i>Kiểm Kê Định Kỳ Thiết Bị, Tài Sản Công &amp; Vật Tư</h3><p class="text-xs text-slate-400">Lập đợt kiểm kê, nhập số lượng thực đếm, tổng hợp chênh lệch và chốt biên bản vào MySQL.</p></div>
      ${canCreate ? `<button onclick="openNewAuditModal()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-bold text-xs">+ Bắt Đầu Đợt Kiểm Kê</button>` : ''}
    </div>
    <div class="space-y-3">${cards || '<div class="glass-panel rounded-2xl p-8 text-center text-xs text-slate-400">Chưa có đợt kiểm kê nào.</div>'}</div>`;
}

function openNewAuditModal() {
  openExtModal(
    '<i class="fa-solid fa-clipboard-list text-emerald-400"></i> Tạo Đợt Kiểm Kê Mới',
    `<form onsubmit="submitNewAudit(event)" class="space-y-4">
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Tên đợt kiểm kê *</label><input type="text" id="auTitle" required value="Kiểm kê định kỳ Quý ${Math.ceil((new Date().getMonth() + 1) / 3)}/${new Date().getFullYear()}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Loại kiểm kê</label><select id="auType" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"><option value="EQUIPMENT">Thiết bị &amp; Tài sản công</option><option value="CONSUMABLES">Kho Vật tư tiêu hao</option></select></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Phạm vi Khoa/Phòng</label><select id="auDept" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"><option value="ALL">Toàn Bệnh viện</option>${deptOptionsHtml()}</select></div>
      </div>
      <div class="pt-3 border-t border-slate-800 flex justify-end gap-2">
        <button type="button" onclick="closeModal('extModal')" class="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300">Hủy</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-bold text-xs">Khởi tạo đợt kiểm kê</button>
      </div>
    </form>`
  );
}

async function submitNewAudit(e) {
  e.preventDefault();
  try {
    const res = await apiRequest('/audits', {
      method: 'POST',
      body: { title: document.getElementById('auTitle').value, auditType: document.getElementById('auType').value, dept: document.getElementById('auDept').value }
    });
    extState = res.extended;
    renderAllExtended();
    closeModal('extModal');
    showToast(res.message, 'success');
  } catch (err) { showToast(err.message, 'error'); }
}

function openAuditDetailModal(auditId) {
  const a = extState.audits.find(x => x.id === auditId);
  if (!a) return;
  const readonly = a.status === 'COMPLETED' || !hasRole('DIRECTOR', 'MANAGER');
  const rows = a.items.map((it, idx) => {
    const diff = Number(it.actual) - Number(it.expected);
    return `<tr class="border-b border-slate-800/70">
      <td class="py-2 px-2 font-mono text-xs text-cyan-400">${escapeHtml(it.id)}</td>
      <td class="py-2 px-2 text-xs text-white">${escapeHtml(it.name)}</td>
      <td class="py-2 px-2 font-mono text-xs text-center">${it.expected}</td>
      <td class="py-2 px-2 text-center"><input type="number" min="0" data-audit-idx="${idx}" value="${it.actual}" ${readonly ? 'disabled' : ''} class="w-16 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-xs font-mono text-center text-white"></td>
      <td class="py-2 px-2 font-mono text-xs text-center ${diff === 0 ? 'text-emerald-400' : 'text-rose-400 font-bold'}">${diff === 0 ? 'Đủ' : (diff > 0 ? `+${diff}` : diff)}</td>
    </tr>`;
  }).join('');

  openExtModal(
    `<i class="fa-solid fa-clipboard-check text-emerald-400"></i> ${escapeHtml(a.code)} - ${escapeHtml(a.title)}`,
    `<div class="space-y-4">
      <div class="max-h-72 overflow-y-auto"><table class="w-full text-left border-collapse">
        <thead><tr class="border-b border-slate-800 text-[11px] font-mono text-slate-400"><th class="py-2 px-2">Mã</th><th class="py-2 px-2">Tên hạng mục</th><th class="py-2 px-2 text-center">Sổ sách</th><th class="py-2 px-2 text-center">Thực đếm</th><th class="py-2 px-2 text-center">Chênh lệch</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
      <div class="pt-3 border-t border-slate-800 flex justify-end gap-2">
        <button onclick="closeModal('extModal')" class="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300">Đóng</button>
        ${!readonly ? `<button onclick="saveAuditProgress(${a.id}, false)" class="px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-400 text-xs font-bold">Lưu tạm</button>
        <button onclick="saveAuditProgress(${a.id}, true)" class="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 text-xs font-bold">Kết thúc đợt kiểm kê</button>` : ''}
      </div>
    </div>`
  );
}

async function saveAuditProgress(auditId, complete) {
  const a = extState.audits.find(x => x.id === auditId);
  if (!a) return;
  const updatedItems = a.items.map((it, idx) => {
    const inp = document.querySelector(`[data-audit-idx="${idx}"]`);
    return { ...it, actual: inp ? Math.max(0, parseInt(inp.value, 10) || 0) : it.actual };
  });
  try {
    const res = await apiRequest(`/audits/${auditId}`, { method: 'PUT', body: { items: updatedItems, complete } });
    extState = res.extended;
    renderAllExtended();
    closeModal('extModal');
    showToast(res.message, 'success');
  } catch (err) { showToast(err.message, 'error'); }
}

// ============================================================
// 11. THỐNG KÊ ĐA CHIỀU & NHẬP EXCEL/CSV CÓ DRY-RUN (Mục 7.1 & 7.2)
// ============================================================
function renderStatsReport() {
  const el = document.getElementById('rp-sub-stats');
  if (!el) return;
  const activeCnt = equipmentList.filter(e => e.status === 'ACTIVE').length;
  const maintCnt = equipmentList.filter(e => e.status === 'MAINTENANCE' || e.status === 'CALIBRATION').length;
  const brokenCnt = equipmentList.filter(e => e.status === 'BROKEN').length;
  const disposedCnt = equipmentList.filter(e => e.status === 'DISPOSED').length;
  const lowCs = consumables.filter(c => c.stock <= c.minThreshold).length;
  el.innerHTML = `
    <div class="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div><h3 class="font-bold text-base dark:text-white"><i class="fa-solid fa-chart-line text-cyan-400 mr-2"></i>Báo Cáo Thống Kê Đa Chiều &amp; Xuất Excel</h3><p class="text-xs text-slate-400">Thống kê theo Khoa/Phòng, Trạng thái vận hành, Kiểm định, Bảo hành và Vật tư tồn kho thấp.</p></div>
      <button onclick="exportEquipmentCSV()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-bold text-xs"><i class="fa-solid fa-file-excel mr-1"></i>Xuất Báo Cáo Excel (CSV)</button>
    </div>
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="glass-panel rounded-2xl p-4"><span class="text-xs text-slate-400 font-mono">ĐANG HOẠT ĐỘNG</span><div class="text-2xl font-extrabold font-mono text-emerald-400 mt-1">${activeCnt} máy</div></div>
      <div class="glass-panel rounded-2xl p-4"><span class="text-xs text-slate-400 font-mono">BẢO TRÌ / KIỂM ĐỊNH</span><div class="text-2xl font-extrabold font-mono text-amber-400 mt-1">${maintCnt} máy</div></div>
      <div class="glass-panel rounded-2xl p-4"><span class="text-xs text-slate-400 font-mono">BÁO HỎNG KHẨN</span><div class="text-2xl font-extrabold font-mono text-rose-400 mt-1">${brokenCnt} máy</div></div>
      <div class="glass-panel rounded-2xl p-4"><span class="text-xs text-slate-400 font-mono">ĐÃ THANH LÝ</span><div class="text-2xl font-extrabold font-mono text-slate-400 mt-1">${disposedCnt} máy</div></div>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="glass-panel rounded-2xl p-4"><span class="text-xs text-slate-400">Hồ sơ Kiểm định / Giấy phép</span><div class="text-xl font-bold font-mono text-amber-400 mt-1">${extState.compliance.length} hồ sơ</div></div>
      <div class="glass-panel rounded-2xl p-4"><span class="text-xs text-slate-400">Hồ sơ Bảo hành đang quản lý</span><div class="text-xl font-bold font-mono text-emerald-400 mt-1">${extState.warranties.length} hồ sơ</div></div>
      <div class="glass-panel rounded-2xl p-4"><span class="text-xs text-slate-400">Vật tư dưới định mức tồn kho</span><div class="text-xl font-bold font-mono text-rose-400 mt-1">${lowCs} mặt hàng</div></div>
    </div>`;
}

function renderBulkImport() {
  const el = document.getElementById('rp-sub-import');
  if (!el) return;
  el.innerHTML = `
    <div class="glass-panel rounded-2xl p-6 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div><h3 class="font-bold text-base dark:text-white"><i class="fa-solid fa-file-excel text-emerald-400 mr-2"></i>Nhập Dữ Liệu Thiết Bị Hàng Loạt Từ Excel / CSV</h3><p class="text-xs text-slate-400">Hỗ trợ chế độ CREATE / UPDATE / UPSERT và kiểm tra lỗi Dry-Run trước khi lưu vào MySQL.</p></div>
        <button onclick="downloadImportTemplate()" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 text-xs font-bold"><i class="fa-solid fa-download mr-1"></i>Tải Tệp Mẫu (.csv)</button>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">1. Chọn tệp CSV (xuất từ Excel)</label><input type="file" id="bulkCsvFile" accept=".csv" onchange="parseBulkCsvFile(event)" class="w-full text-xs text-slate-300 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-cyan-500/20 file:text-cyan-400"></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">2. Chế độ nhập</label><select id="bulkMode" class="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"><option value="UPSERT">UPSERT (Thêm mới + Cập nhật mã trùng)</option><option value="CREATE">CREATE (Chỉ thêm mã mới)</option><option value="UPDATE">UPDATE (Chỉ cập nhật mã đã có)</option></select></div>
        <div class="flex items-end"><label class="flex items-center gap-2 text-xs text-amber-400 cursor-pointer"><input type="checkbox" id="bulkDryRun" checked class="w-4 h-4 accent-amber-500"> Chỉ kiểm tra, không lưu dữ liệu (Dry-Run)</label></div>
      </div>
      <div class="flex justify-end"><button onclick="runBulkImport()" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-bold text-xs"><i class="fa-solid fa-play mr-1"></i>Kiểm tra / Nhập Dữ Liệu</button></div>
      <div id="bulkImportResult" class="hidden p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs"></div>
    </div>`;
}

function downloadImportTemplate() {
  const csv = '\uFEFFMa_TB,Ten_TB,Hang,Model_Serial,Khoa,Rui_Ro,Trang_Thai,Gia_Trieu_VND,Do_Ben_%,Han_KD\nEQ-2026-099,Máy siêu âm tổng quát mẫu,GE Healthcare,LOGIQ P9 / SN:999,Chẩn đoán hình ảnh,B,ACTIVE,1200,98,2027-06-30';
  const a = document.createElement('a');
  a.href = encodeURI('data:text/csv;charset=utf-8,' + csv);
  a.download = 'MEMS_Mau_Nhap_ThietBi.csv';
  a.click();
}

function parseBulkCsvFile(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const lines = String(ev.target.result || '').replace(/^\uFEFF/, '').split(/\r?\n/).filter(l => l.trim());
    if (lines.length < 2) { showToast('Tệp CSV không có dữ liệu.', 'error'); return; }
    const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
    importParsedRows = lines.slice(1).map(line => {
      const vals = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
      const obj = {};
      headers.forEach((h, i) => { obj[h] = vals[i] ?? ''; });
      return obj;
    });
    showToast(`Đã đọc ${importParsedRows.length} dòng từ tệp CSV. Bấm nút để kiểm tra!`, 'info');
  };
  reader.readAsText(file, 'utf-8');
}

async function runBulkImport() {
  if (!importParsedRows.length) { showToast('Vui lòng chọn tệp CSV trước.', 'error'); return; }
  const mode = document.getElementById('bulkMode').value;
  const dryRun = document.getElementById('bulkDryRun').checked;
  try {
    const res = await apiRequest('/import/equipment', { method: 'POST', body: { mode, dryRun, rows: importParsedRows } });
    const box = document.getElementById('bulkImportResult');
    box.classList.remove('hidden');
    if (res.errorCount > 0) {
      box.innerHTML = `<div class="text-rose-400 font-bold mb-2">${escapeHtml(res.message)}</div><ul class="list-disc pl-5 space-y-1 text-rose-300">${res.errors.map(er => `<li>${escapeHtml(er)}</li>`).join('')}</ul>`;
    } else {
      box.innerHTML = `<div class="text-emerald-400 font-bold">${escapeHtml(res.message)}</div>`;
      if (!res.dryRun && res.state) {
        applyServerState(res.state);
        renderAll();
        showToast(res.message, 'success');
      }
    }
  } catch (err) { showToast(err.message, 'error'); }
}

// ============================================================
// 12. TRUNG TÂM PHÊ DUYỆT & ĐỐI TÁC (Mục 6.3 & 7.3)
// ============================================================
function renderApprovalsCenter() {
  const el = document.getElementById('us-sub-approvals');
  if (!el) return;
  const items = [
    ...extState.transfers.filter(x => x.status === 'PENDING').map(x => ({ kind: 'Điều chuyển', code: x.code, desc: `${x.eqId}: ${x.fromDept} → ${x.toDept} (${x.reason})`, ok: `updateTransferStatus(${x.id},'APPROVED')`, no: `updateTransferStatus(${x.id},'REJECTED')` })),
    ...extState.loans.filter(x => x.status === 'PENDING').map(x => ({ kind: 'Mượn máy', code: x.code, desc: `${x.eqId} cho ${x.borrowerDept} (${x.reason})`, ok: `updateLoanStatus(${x.id},'BORROWED')`, no: `updateLoanStatus(${x.id},'REJECTED')` })),
    ...extState.disposals.filter(x => x.status === 'PENDING').map(x => ({ kind: 'Thanh lý', code: x.code, desc: `${x.eqId}: ${x.reason}`, ok: `updateDisposalStatus(${x.id},'APPROVED')`, no: `updateDisposalStatus(${x.id},'REJECTED')` })),
    ...extState.procurements.filter(x => x.status === 'PENDING').map(x => ({ kind: 'Mua sắm', code: x.code, desc: `${x.itemName} x${x.quantity} (${x.estimatedCost ?? 0} Tr ₫) - ${x.dept}`, ok: `updateProcurementStatus(${x.id},'APPROVED')`, no: `updateProcurementStatus(${x.id},'REJECTED')` }))
  ];

  el.innerHTML = `
    <div class="glass-panel rounded-2xl p-5"><h3 class="font-bold text-base dark:text-white"><i class="fa-solid fa-stamp text-amber-400 mr-2"></i>Trung Tâm Phê Duyệt Của Ban Giám Đốc (${items.length} phiếu chờ)</h3><p class="text-xs text-slate-400">Tổng hợp tất cả phiếu Điều chuyển, Mượn máy, Thanh lý và Đề xuất Mua sắm đang chờ duyệt.</p></div>
    <div class="space-y-3">${items.length ? items.map(it => `
      <div class="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div><span class="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 font-bold mr-2">${it.kind}</span><strong class="font-mono text-xs text-cyan-400">${escapeHtml(it.code)}</strong><p class="text-xs dark:text-slate-200 mt-1">${escapeHtml(it.desc)}</p></div>
        <div class="flex gap-2"><button onclick="${it.ok}" class="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 text-xs font-bold">Phê duyệt</button><button onclick="${it.no}" class="px-3.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 text-xs font-bold">Từ chối</button></div>
      </div>`).join('') : '<div class="glass-panel rounded-2xl p-8 text-center text-xs text-emerald-400"><i class="fa-solid fa-circle-check mr-1"></i>Không còn phiếu nào tồn đọng chờ phê duyệt!</div>'}</div>`;
}

function renderPartners() {
  const el = document.getElementById('us-sub-partners');
  if (!el) return;
  const typeLbl = { SUPPLIER: 'Nhà cung cấp', MAINTENANCE: 'Đơn vị bảo trì', REPAIR: 'Đơn vị sửa chữa', CALIBRATION: 'Đơn vị kiểm định' };
  const rows = extState.partners.map(p => `
    <tr class="hover:bg-slate-800/40">
      <td class="py-3 px-4 font-semibold text-xs dark:text-white">${escapeHtml(p.name)}</td>
      <td class="py-3 px-4 text-xs text-cyan-400">${escapeHtml(typeLbl[p.partnerType] || p.partnerType)}</td>
      <td class="py-3 px-4 font-mono text-xs text-slate-300">${escapeHtml(p.phone || '--')} • ${escapeHtml(p.email || '--')}</td>
      <td class="py-3 px-4 text-xs text-slate-400">${escapeHtml(p.address || '--')}</td>
      <td class="py-3 px-4 text-right">${isDirector() ? `<button onclick="deletePartner(${p.id})" class="text-slate-500 hover:text-rose-400"><i class="fa-solid fa-trash-can"></i></button>` : ''}</td>
    </tr>`).join('');

  el.innerHTML = `
    <div class="glass-panel rounded-2xl p-5 flex justify-between items-center">
      <div><h3 class="font-bold text-base dark:text-white"><i class="fa-solid fa-building text-cyan-400 mr-2"></i>Danh Bạ Đối Tác, Nhà Cung Cấp &amp; Đơn Vị Bảo Trì</h3></div>
      <button onclick="openPartnerModal()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold text-xs">+ Thêm Đối Tác</button>
    </div>
    <div class="glass-panel rounded-2xl overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-left border-collapse">
      <thead><tr class="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400 bg-slate-900/60"><th class="py-3 px-4">Tên đối tác</th><th class="py-3 px-4">Phân loại</th><th class="py-3 px-4">Liên hệ</th><th class="py-3 px-4">Địa chỉ</th><th class="py-3 px-4 text-right">Xóa</th></tr></thead>
      <tbody class="divide-y divide-slate-800/70">${rows || '<tr><td colspan="5" class="py-8 text-center text-xs text-slate-400">Chưa có đối tác nào.</td></tr>'}</tbody>
    </table></div></div>`;
}

function openPartnerModal() {
  openExtModal(
    '<i class="fa-solid fa-building text-cyan-400"></i> Thêm Đối Tác / Nhà Cung Cấp',
    `<form onsubmit="submitPartner(event)" class="space-y-4">
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Tên đơn vị *</label><input type="text" id="ptName" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Loại đối tác</label><select id="ptType" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"><option value="SUPPLIER">Nhà cung cấp</option><option value="MAINTENANCE">Đơn vị bảo trì</option><option value="REPAIR">Đơn vị sửa chữa</option><option value="CALIBRATION">Đơn vị kiểm định</option></select></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Số điện thoại</label><input type="text" id="ptPhone" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white"></div>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Email</label><input type="email" id="ptEmail" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Địa chỉ</label><input type="text" id="ptAddr" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
      </div>
      <div class="pt-3 border-t border-slate-800 flex justify-end gap-2">
        <button type="button" onclick="closeModal('extModal')" class="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300">Hủy</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold text-xs">Lưu đối tác</button>
      </div>
    </form>`
  );
}

async function submitPartner(e) {
  e.preventDefault();
  try {
    const res = await apiRequest('/partners', {
      method: 'POST',
      body: { name: document.getElementById('ptName').value, partnerType: document.getElementById('ptType').value, phone: document.getElementById('ptPhone').value, email: document.getElementById('ptEmail').value, address: document.getElementById('ptAddr').value }
    });
    extState = res.extended;
    renderAllExtended();
    closeModal('extModal');
    showToast(res.message, 'success');
  } catch (err) { showToast(err.message, 'error'); }
}

async function deletePartner(id) {
  if (!confirm('Xóa đối tác này?')) return;
  try {
    const res = await apiRequest(`/partners/${id}`, { method: 'DELETE' });
    extState = res.extended;
    renderAllExtended();
    showToast(res.message, 'info');
  } catch (err) { showToast(err.message, 'error'); }
}

// ============================================================
// 13. CẬP NHẬT THÔNG TIN VẬT TƯ TIÊU HAO
// ============================================================
function openEditConsumableModal(idx) {
  const c = consumables[idx];
  if (!c) return;
  openExtModal(
    `<i class="fa-solid fa-pen text-amber-400"></i> Cập Nhật Vật Tư: ${escapeHtml(c.id)}`,
    `<form onsubmit="submitEditConsumable(event,'${escapeHtml(c.id)}')" class="space-y-4">
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Tên vật tư *</label><input type="text" id="ecName" required value="${escapeHtml(c.name)}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Nhóm vật tư</label><input type="text" id="ecCat" value="${escapeHtml(c.category)}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Đơn vị tính</label><input type="text" id="ecUnit" value="${escapeHtml(c.unit)}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
      </div>
      <div class="grid grid-cols-${canViewCosts() ? '3' : '2'} gap-3">
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Tồn kho hiện tại</label><input type="number" id="ecStock" min="0" value="${c.stock}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white"></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Định mức tối thiểu</label><input type="number" id="ecMin" min="0" value="${c.minThreshold}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white"></div>
        ${canViewCosts() ? `<div><label class="block text-xs font-semibold text-slate-400 mb-1">Đơn giá (Tr ₫)</label><input type="number" step="0.01" id="ecPrice" min="0" value="${c.price ?? 0}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white"></div>` : ''}
      </div>
      <div class="pt-3 border-t border-slate-800 flex justify-end gap-2">
        <button type="button" onclick="closeModal('extModal')" class="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300">Hủy</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold text-xs">Lưu cập nhật</button>
      </div>
    </form>`
  );
}

async function submitEditConsumable(e, id) {
  e.preventDefault();
  try {
    const res = await apiRequest(`/consumables/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: {
        name: document.getElementById('ecName').value,
        category: document.getElementById('ecCat').value,
        unit: document.getElementById('ecUnit').value,
        stock: document.getElementById('ecStock').value,
        minThreshold: document.getElementById('ecMin').value,
        price: document.getElementById('ecPrice')?.value
      }
    });
    applyServerState(res.state);
    renderAll();
    closeModal('extModal');
    showToast(res.message, 'success');
  } catch (err) { showToast(err.message, 'error'); }
}

// ============================================================
// 14. KHO LẠNH & MÔI TRƯỜNG BẢO QUẢN THỰC TẾ (CHUẨN GSP)
// ============================================================
function renderColdStorage() {
  const root = document.getElementById('coldStorageRoot');
  if (!root) return;

  const rooms = extState.coldRooms || [];
  const items = extState.coldRoomItems || [];
  const logs = extState.coldRoomLogs || [];
  const alertCount = rooms.filter(r => r.status === 'ALERT').length;

  const badgeEl = document.getElementById('badge-cold-alert');
  if (badgeEl) {
    badgeEl.textContent = alertCount ? `${alertCount} CẢNH BÁO` : 'GSP OK';
    badgeEl.className = alertCount
      ? 'text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 animate-pulse font-bold'
      : 'text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400';
  }

  const roomCards = rooms.map(r => {
    const al = r.status === 'ALERT';
    const itemCnt = items.filter(it => it.roomId === r.id).length;
    const isSel = selectedColdRoomId === r.id;
    return `<div onclick="selectedColdRoomId='${escapeHtml(r.id)}'; renderColdStorage();" class="glass-panel rounded-2xl p-5 cursor-pointer transition border ${al ? 'border-rose-500 glow-rose' : isSel ? 'border-cyan-400' : 'border-slate-200 dark:border-slate-800 hover:border-cyan-500/40'}">
      <div class="flex justify-between items-center mb-2">
        <span class="font-mono text-xs font-bold ${al ? 'text-rose-400' : 'text-cyan-400'}">${escapeHtml(r.id)}</span>
        <span class="text-[10px] font-mono px-2 py-0.5 rounded-full ${al ? 'bg-rose-500/20 text-rose-400 animate-pulse font-bold' : 'bg-emerald-500/15 text-emerald-400'}">${al ? 'VƯỢT NGƯỠNG' : 'ĐẠT CHUẨN'}</span>
      </div>
      <h4 class="font-bold text-sm dark:text-white">${escapeHtml(r.name)}</h4>
      <p class="text-[11px] text-slate-400 mt-0.5">${escapeHtml(r.location)} • <strong class="text-cyan-400">${itemCnt} mặt hàng</strong></p>
      <div class="grid grid-cols-3 gap-2 text-center pt-3 mt-3 border-t border-slate-200 dark:border-slate-800">
        <div><span class="text-[10px] text-slate-400 block">Hiện tại</span><strong class="font-mono text-sm ${al ? 'text-rose-400' : 'text-emerald-400'}">${r.currentTemp.toFixed(1)}°C</strong></div>
        <div><span class="text-[10px] text-slate-400 block">Ngưỡng chuẩn</span><strong class="font-mono text-xs text-amber-400">${r.minTemp}~${r.maxTemp}°C</strong></div>
        <div><span class="text-[10px] text-slate-400 block">Độ ẩm</span><strong class="font-mono text-sm text-cyan-400">${r.currentHumidity}%</strong></div>
      </div>
      <div class="mt-3 pt-2.5 border-t border-slate-800/80 flex gap-1.5" onclick="event.stopPropagation()">
        <button onclick="openColdLogModal('${escapeHtml(r.id)}')" class="flex-1 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-400 text-[11px] font-semibold"><i class="fa-solid fa-thermometer-half mr-1"></i>Đo nhiệt ca trực</button>
        ${hasRole('ENGINEER', 'DIRECTOR') ? `<button onclick="openColdConfigModal('${escapeHtml(r.id)}')" title="Cài đặt ngưỡng" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-amber-500/20 text-slate-300 hover:text-amber-400 text-[11px]"><i class="fa-solid fa-sliders"></i></button>` : ''}
      </div>
    </div>`;
  }).join('');

  const filteredItems = selectedColdRoomId === 'ALL' ? items : items.filter(it => it.roomId === selectedColdRoomId);
  const todayMs = Date.now();
  const itemRows = filteredItems.map(it => {
    const room = rooms.find(r => r.id === it.roomId);
    const daysLeft = it.expiryDate ? Math.ceil((new Date(it.expiryDate) - todayMs) / 86400000) : 999;
    const expBadge = daysLeft < 0
      ? '<span class="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400 font-bold">Hết hạn</span>'
      : daysLeft <= 30
        ? `<span class="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 font-bold">Còn ${daysLeft} ngày</span>`
        : '';
    return `<tr class="hover:bg-slate-800/40">
      <td class="py-3 px-4"><div class="font-semibold text-xs dark:text-white">${escapeHtml(it.itemName)}</div><div class="text-[11px] text-slate-400">${escapeHtml(it.category)} ${it.lotNumber ? `• Lô: <span class="font-mono text-cyan-400">${escapeHtml(it.lotNumber)}</span>` : ''}</div></td>
      <td class="py-3 px-4 text-xs text-slate-300">${escapeHtml(room ? room.name : it.roomId)}</td>
      <td class="py-3 px-4 font-mono text-xs"><strong class="dark:text-white text-sm">${it.quantity}</strong> <span class="text-slate-400">${escapeHtml(it.unit)}</span></td>
      <td class="py-3 px-4 font-mono text-xs text-slate-300">${escapeHtml(it.expiryDate || '--')}${expBadge}</td>
      <td class="py-3 px-4 text-right">
        <div class="flex justify-end items-center gap-1">
          <button onclick="adjustColdItemQty(${it.id},-10)" class="px-1.5 h-7 rounded bg-rose-500/15 hover:bg-rose-500/30 text-rose-400 text-[11px] font-mono font-bold">-10</button>
          <button onclick="adjustColdItemQty(${it.id},-1)" class="px-1.5 h-7 rounded bg-slate-800 hover:bg-rose-500/20 text-slate-300 text-[11px] font-mono font-bold">-1</button>
          <button onclick="adjustColdItemQty(${it.id},1)" class="px-1.5 h-7 rounded bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-400 text-[11px] font-mono font-bold">+1</button>
          <button onclick="adjustColdItemQty(${it.id},10)" class="px-1.5 h-7 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 text-[11px] font-mono font-bold">+10</button>
          ${hasRole('ENGINEER', 'DIRECTOR', 'MANAGER') ? `<button onclick="deleteColdItem(${it.id})" title="Xóa" class="ml-1 w-7 h-7 rounded bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 text-xs"><i class="fa-solid fa-trash-can"></i></button>` : ''}
        </div>
      </td>
    </tr>`;
  }).join('');

  const logRows = logs.slice(0, 12).map(l => `
    <tr class="hover:bg-slate-800/40">
      <td class="py-2.5 px-4 font-mono text-xs text-slate-400">${escapeHtml(String(l.recordedAt || '').slice(0, 16).replace('T', ' '))}</td>
      <td class="py-2.5 px-4 text-xs font-semibold dark:text-white">${escapeHtml(l.roomName)}</td>
      <td class="py-2.5 px-4 font-mono text-xs ${l.status === 'ALERT' ? 'text-rose-400 font-bold' : 'text-emerald-400'}">${l.temp.toFixed(1)}°C / ${l.humidity}%</td>
      <td class="py-2.5 px-4 text-xs text-slate-400">${escapeHtml(l.recordedBy)}${l.note ? ` — ${escapeHtml(l.note)}` : ''}</td>
    </tr>`).join('');

  root.innerHTML = `
    <div class="glass-panel rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 text-2xl"><i class="fa-solid fa-temperature-low"></i></div>
        <div>
          <h3 class="text-lg font-bold dark:text-white">Quản Lý Kho Lạnh &amp; Vật Phẩm Bảo Quản (Chuẩn GSP)</h3>
          <p class="text-xs text-slate-400">Theo dõi nhiệt độ/độ ẩm thực tế, kiểm soát vắc-xin, chế phẩm máu, hóa chất xét nghiệm bên trong từng kho và nhật ký đo theo ca.</p>
        </div>
      </div>
      <div class="flex flex-wrap gap-2">
        <button onclick="selectedColdRoomId='ALL'; renderColdStorage();" class="px-3 py-2 rounded-xl ${selectedColdRoomId === 'ALL' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'bg-slate-800 text-slate-300'} text-xs font-semibold">Tất cả kho (${items.length})</button>
        <button onclick="openAddColdItemModal()" class="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold text-xs"><i class="fa-solid fa-plus mr-1"></i>Nhập Vật Phẩm Vào Kho Lạnh</button>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">${roomCards}</div>

    <div class="glass-panel rounded-2xl overflow-hidden">
      <div class="px-5 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 class="font-bold text-sm dark:text-white"><i class="fa-solid fa-vials text-cyan-400 mr-2"></i>Danh Sách Vật Phẩm Đang Bảo Quản Trong Kho Lạnh</h4>
          <p class="text-xs text-slate-400">Đang lọc: <strong class="text-cyan-400">${selectedColdRoomId === 'ALL' ? 'Tất cả kho lạnh' : escapeHtml(rooms.find(r => r.id === selectedColdRoomId)?.name || selectedColdRoomId)}</strong></p>
        </div>
      </div>
      <div class="overflow-x-auto"><table class="w-full text-left border-collapse">
        <thead><tr class="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400 bg-slate-900/60"><th class="py-3 px-4">Tên vật phẩm / Số lô</th><th class="py-3 px-4">Kho bảo quản</th><th class="py-3 px-4">Số lượng tồn</th><th class="py-3 px-4">Hạn sử dụng</th><th class="py-3 px-4 text-right">Xuất / Nhập nhanh</th></tr></thead>
        <tbody class="divide-y divide-slate-800/70">${itemRows || '<tr><td colspan="5" class="py-8 text-center text-xs text-slate-400">Kho lạnh này chưa có vật phẩm nào.</td></tr>'}</tbody>
      </table></div>
    </div>

    <div class="glass-panel rounded-2xl overflow-hidden">
      <div class="px-5 py-4 border-b border-slate-800"><h4 class="font-bold text-sm dark:text-white"><i class="fa-solid fa-clipboard-check text-emerald-400 mr-2"></i>Nhật Ký Đo Nhiệt Độ &amp; Độ Ẩm Theo Ca (GSP)</h4></div>
      <div class="overflow-x-auto"><table class="w-full text-left border-collapse">
        <thead><tr class="border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400 bg-slate-900/60"><th class="py-2.5 px-4">Thời gian</th><th class="py-2.5 px-4">Kho lạnh</th><th class="py-2.5 px-4">Nhiệt độ / Độ ẩm</th><th class="py-2.5 px-4">Người đo &amp; Ghi chú</th></tr></thead>
        <tbody class="divide-y divide-slate-800/70">${logRows || '<tr><td colspan="4" class="py-6 text-center text-xs text-slate-400">Chưa có bản ghi đo nhiệt độ nào. Bấm "Đo nhiệt ca trực" trên thẻ kho lạnh để ghi nhận.</td></tr>'}</tbody>
      </table></div>
    </div>`;
}

function openColdLogModal(roomId) {
  const r = extState.coldRooms.find(x => x.id === roomId);
  if (!r) return;
  openExtModal(
    `<i class="fa-solid fa-thermometer-half text-cyan-400"></i> Ghi Nhận Nhiệt Độ Ca Trực: ${escapeHtml(r.name)}`,
    `<form onsubmit="submitColdLog(event,'${escapeHtml(r.id)}')" class="space-y-4">
      <div class="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300">Ngưỡng chuẩn cho phép: <strong class="text-amber-400 font-mono">${r.minTemp}°C ~ ${r.maxTemp}°C</strong>. Nếu vượt ngưỡng, hệ thống tự bật cảnh báo đỏ.</div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Nhiệt độ đo được (°C) *</label><input type="number" step="0.1" id="clTemp" required value="${r.currentTemp}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white"></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Độ ẩm (%) *</label><input type="number" id="clHum" required min="0" max="100" value="${r.currentHumidity}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white"></div>
      </div>
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Ghi chú ca trực</label><input type="text" id="clNote" placeholder="VD: Ca sáng - cửa tủ đóng kín, máy nén chạy ổn định" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
      <div class="pt-3 border-t border-slate-800 flex justify-end gap-2">
        <button type="button" onclick="closeModal('extModal')" class="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300">Hủy</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold text-xs">Lưu vào MySQL</button>
      </div>
    </form>`
  );
}

async function submitColdLog(e, roomId) {
  e.preventDefault();
  try {
    const res = await apiRequest(`/cold-rooms/${encodeURIComponent(roomId)}/log`, {
      method: 'POST',
      body: { temp: document.getElementById('clTemp').value, humidity: document.getElementById('clHum').value, note: document.getElementById('clNote').value }
    });
    extState = res.extended;
    renderAllExtended();
    closeModal('extModal');
    showToast(res.message, res.message.includes('Cảnh báo') ? 'error' : 'success');
  } catch (err) { showToast(err.message, 'error'); }
}

function openColdConfigModal(roomId) {
  const r = extState.coldRooms.find(x => x.id === roomId);
  if (!r) return;
  openExtModal(
    `<i class="fa-solid fa-sliders text-amber-400"></i> Cài Đặt Ngưỡng: ${escapeHtml(r.name)}`,
    `<form onsubmit="submitColdConfig(event,'${escapeHtml(r.id)}')" class="space-y-4">
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Tên kho lạnh</label><input type="text" id="ccName" required value="${escapeHtml(r.name)}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Vị trí</label><input type="text" id="ccLoc" required value="${escapeHtml(r.location)}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Nhiệt độ tối thiểu (°C)</label><input type="number" step="0.1" id="ccMin" required value="${r.minTemp}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white"></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Nhiệt độ tối đa (°C)</label><input type="number" step="0.1" id="ccMax" required value="${r.maxTemp}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white"></div>
      </div>
      <div class="pt-3 border-t border-slate-800 flex justify-end gap-2">
        <button type="button" onclick="closeModal('extModal')" class="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300">Hủy</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold text-xs">Lưu cài đặt</button>
      </div>
    </form>`
  );
}

async function submitColdConfig(e, roomId) {
  e.preventDefault();
  try {
    const res = await apiRequest(`/cold-rooms/${encodeURIComponent(roomId)}`, {
      method: 'PUT',
      body: { name: document.getElementById('ccName').value, location: document.getElementById('ccLoc').value, minTemp: document.getElementById('ccMin').value, maxTemp: document.getElementById('ccMax').value }
    });
    extState = res.extended;
    renderAllExtended();
    closeModal('extModal');
    showToast(res.message, 'success');
  } catch (err) { showToast(err.message, 'error'); }
}

function openAddColdItemModal() {
  const roomOpts = (extState.coldRooms || []).map(r => `<option value="${escapeHtml(r.id)}" ${r.id === selectedColdRoomId ? 'selected' : ''}>${escapeHtml(r.id)} - ${escapeHtml(r.name)}</option>`).join('');
  openExtModal(
    '<i class="fa-solid fa-vials text-cyan-400"></i> Nhập Vật Phẩm Vào Kho Lạnh',
    `<form onsubmit="submitAddColdItem(event)" class="space-y-4">
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Chọn kho lạnh bảo quản *</label><select id="ciRoom" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white">${roomOpts}</select></div>
      <div><label class="block text-xs font-semibold text-slate-400 mb-1">Tên vật phẩm (Vắc-xin / Huyết tương / Hóa chất...) *</label><input type="text" id="ciName" required placeholder="VD: Vắc-xin Cúm tứ giá Vaxigrip Tetra" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Phân loại</label><select id="ciCat" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"><option>Vắc-xin</option><option>Chế phẩm máu</option><option>Hóa chất XN</option><option>Sinh phẩm</option><option>Mẫu bệnh phẩm</option><option>Vật tư đặc biệt</option></select></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Số lô (Lot)</label><input type="text" id="ciLot" placeholder="LOT-2612" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white"></div>
      </div>
      <div class="grid grid-cols-3 gap-3">
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Số lượng *</label><input type="number" id="ciQty" required min="1" value="20" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white"></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Đơn vị</label><input type="text" id="ciUnit" value="Hộp" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
        <div><label class="block text-xs font-semibold text-slate-400 mb-1">Hạn sử dụng</label><input type="date" id="ciExp" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"></div>
      </div>
      <div class="pt-3 border-t border-slate-800 flex justify-end gap-2">
        <button type="button" onclick="closeModal('extModal')" class="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300">Hủy</button>
        <button type="submit" class="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 font-bold text-xs">Lưu vào kho lạnh</button>
      </div>
    </form>`
  );
}

async function submitAddColdItem(e) {
  e.preventDefault();
  try {
    const res = await apiRequest('/cold-room-items', {
      method: 'POST',
      body: { roomId: document.getElementById('ciRoom').value, itemName: document.getElementById('ciName').value, category: document.getElementById('ciCat').value, lotNumber: document.getElementById('ciLot').value, quantity: document.getElementById('ciQty').value, unit: document.getElementById('ciUnit').value, expiryDate: document.getElementById('ciExp').value }
    });
    extState = res.extended;
    renderAllExtended();
    closeModal('extModal');
    showToast(res.message, 'success');
  } catch (err) { showToast(err.message, 'error'); }
}

async function adjustColdItemQty(id, delta) {
  try {
    const res = await apiRequest(`/cold-room-items/${id}/quantity`, { method: 'PATCH', body: { delta } });
    extState = res.extended;
    renderAllExtended();
    showToast(res.message, 'info');
  } catch (err) { showToast(err.message, 'error'); }
}

async function deleteColdItem(id) {
  if (!confirm('Xóa vật phẩm này khỏi kho lạnh?')) return;
  try {
    const res = await apiRequest(`/cold-room-items/${id}`, { method: 'DELETE' });
    extState = res.extended;
    renderAllExtended();
    showToast(res.message, 'info');
  } catch (err) { showToast(err.message, 'error'); }
}
