function getBookings() {
    try {
        return JSON.parse(localStorage.getItem('allBookings')) || [];
    } catch (e) {
        return [];
    }
}

function getBookingId(item) {
    return String((item && (item.bookingId || item.id)) || '');
}

function escapeHtml(str) {
    return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}


function saveBookings(bookings) {
    localStorage.setItem('allBookings', JSON.stringify(bookings));
    renderDashboard();
}

function getBadgeClass(status) {
    if (status === 'อนุมัติแล้ว') return 'badge-confirmed';
    if (status === 'กำลังเข้าพัก') return 'badge-checkedin';
    return 'badge-pending';
}

function updateStatus(bookingId, newStatus) {
    const targetId = String(bookingId || '');
    const bookings = getBookings().map(function (item) {
        if (getBookingId(item) === targetId) {
            return Object.assign({}, item, {
                id: item.id || targetId,
                bookingId: item.bookingId || targetId,
                status: newStatus
            });
        }
        return item;
    });
    saveBookings(bookings);
}

function deleteBooking(bookingId) {
    const targetId = String(bookingId || '');
    if (!confirm('ยืนยันการลบรายการจอง ' + targetId + ' ใช่หรือไม่ครับ?')) return;
    const bookings = getBookings().filter(function (item) {
        return getBookingId(item) !== targetId;
    });
    saveBookings(bookings);
}

function saveDailyReport(bookingId) {
    const targetId = String(bookingId || '');
    const textarea = document.getElementById('report-' + targetId);
    if (!textarea) return;
    const reportText = textarea.value.trim();
    const bookings = getBookings().map(function (item) {
        if (getBookingId(item) === targetId) {
            return Object.assign({}, item, {
                id: item.id || targetId,
                bookingId: item.bookingId || targetId,
                dailyReport: reportText
            });
        }
        return item;
    });
    saveBookings(bookings);
}

function renderDashboard() {
    const bookings = getBookings();

    const totalRevenue = bookings.reduce(function (sum, item) {
        return sum + (Number(item.totalPrice) || 0);
    }, 0);
    const totalCats = bookings.reduce(function (sum, item) {
        return sum + (Number(item.catCount) || 0);
    }, 0);

    const statsGrid = document.getElementById('stats-grid');
    if (statsGrid) {
        statsGrid.innerHTML =
            '<div class="stat-box"><div class="stat-label">จำนวนการจองทั้งหมด</div><div class="stat-value">' + bookings.length + ' รายการ</div></div>' +
            '<div class="stat-box"><div class="stat-label">จำนวนน้องแมวในระบบ</div><div class="stat-value">' + totalCats + ' ตัว</div></div>' +
            '<div class="stat-box"><div class="stat-label">ยอดจองรวมทั้งหมด</div><div class="stat-value">฿' + totalRevenue.toLocaleString() + '</div></div>';
    }

    const tbody = document.getElementById('booking-tbody');
    if (tbody) {
        if (bookings.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color:#646e68; padding:2rem;">ยังไม่มีรายการจองในระบบ ลองทำรายการจองจากหน้าแรกดูครับ</td></tr>';
        } else {
            tbody.innerHTML = bookings.map(function (b, index) {
                const safeId = getBookingId(b) || ('MDC-LEGACY-' + (index + 1));
                const safeStatus = b.status || 'รอตรวจสอบสลิป';
                const catNames = b.catNames || (Array.isArray(b.cats) ? b.cats.map(function (c) { return c.name; }).join(', ') : '-');
                const noteText = b.catNotes || b.note || '-';

                return '<tr>' +
                    '<td><strong>' + escapeHtml(safeId) + '</strong></td>' +
                    '<td><div>' + escapeHtml(b.ownerName || '-') + '</div><small style="color:#646e68;">โทร: ' + escapeHtml(b.ownerPhone || '-') + ' | LINE: ' + escapeHtml(b.ownerLine || '-') + '</small></td>' +
                    '<td><div><strong>' + escapeHtml(b.roomName || b.roomNo || '-') + '</strong> (' + (Number(b.nights) || 1) + ' คืน)</div><small style="color:#646e68;">' + escapeHtml(b.checkin || '-') + ' → ' + escapeHtml(b.checkout || '-') + '</small></td>' +
                    '<td><div><strong>' + escapeHtml(catNames) + '</strong> (' + (Number(b.catCount) || 1) + ' ตัว)</div><small style="color:#646e68;">' + escapeHtml(b.catBreed || noteText) + '</small></td>' +
                    '<td><strong>฿' + (Number(b.totalPrice) || 0).toLocaleString() + '</strong></td>' +
                    '<td><span class="badge ' + getBadgeClass(safeStatus) + '">' + escapeHtml(safeStatus) + '</span></td>' +
                    '<td>' +
                        '<button class="btn-action btn-approve" data-action="approve" data-id="' + escapeHtml(safeId) + '">อนุมัติสลิป</button>' +
                        '<button class="btn-action btn-checkin" data-action="checkin" data-id="' + escapeHtml(safeId) + '">เช็กอิน</button>' +
                        '<button class="btn-action btn-delete" data-action="delete" data-id="' + escapeHtml(safeId) + '">ลบ</button>' +
                    '</td>' +
                '</tr>';
            }).join('');
        }
    }

    const careList = document.getElementById('care-list');
    if (careList) {
        if (bookings.length === 0) {
            careList.innerHTML = '<p style="color:#646e68;">ยังไม่มีข้อมูลน้องแมวที่ต้องดูแล</p>';
        } else {
            careList.innerHTML = bookings.map(function (b, index) {
                const safeId = getBookingId(b) || ('MDC-LEGACY-' + (index + 1));
                const catNames = b.catNames || (Array.isArray(b.cats) ? b.cats.map(function (c) { return c.name; }).join(', ') : '-');
                const noteText = b.catNotes || b.note || 'ไม่มีบันทึกเพิ่มเติม';

                return '<div class="care-box">' +
                    '<h4>🐱 ' + escapeHtml(catNames) + ' <small style="font-weight:400; color:#646e68;">(' + escapeHtml(b.roomName || '') + ' | ' + escapeHtml(safeId) + ')</small></h4>' +
                    '<div class="care-note-text"><strong>ข้อควรระวัง / นิสัย:</strong> ' + escapeHtml(noteText) + '</div>' +
                    '<textarea id="report-' + escapeHtml(safeId) + '" rows="2" placeholder="พิมพ์บันทึกการกิน การขับถ่าย หรืออารมณ์น้องแมววันนี้...">' + escapeHtml(b.dailyReport || '') + '</textarea>' +
                    '<button class="btn-primary" style="padding: 0.45rem 1rem; font-size: 0.85rem;" data-action="report" data-id="' + escapeHtml(safeId) + '">บันทึกรายงาน</button>' +
                '</div>';
            }).join('');
        }
    }
}

document.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-action');
    const id = btn.getAttribute('data-id') || '';

    if (action === 'approve') updateStatus(id, 'อนุมัติแล้ว');
    else if (action === 'checkin') updateStatus(id, 'กำลังเข้าพัก');
    else if (action === 'delete') deleteBooking(id);
    else if (action === 'report') saveDailyReport(id);
});

function initAdminDashboard() {
    const clearBtn = document.getElementById('btn-clear-all');
    if (clearBtn) {
        clearBtn.addEventListener('click', function () {
            if (!confirm('ต้องการล้างข้อมูลการจองทั้งหมดในระบบใช่หรือไม่ครับ?')) return;
            localStorage.removeItem('allBookings');
            renderDashboard();
        });
    }
    renderDashboard();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAdminDashboard);
} else {
    initAdminDashboard();
}
