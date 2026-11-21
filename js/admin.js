function getBookings() {
    return JSON.parse(localStorage.getItem('allBookings')) || [];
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
    const bookings = getBookings().map(item => {
        if (item.bookingId === bookingId) {
            return { ...item, status: newStatus };
        }
        return item;
    });
    saveBookings(bookings);
}

function deleteBooking(bookingId) {
    if (!confirm(`ยืนยันการลบรายการจอง ${bookingId} ใช่หรือไม่ครับ?`)) return;
    const bookings = getBookings().filter(item => item.bookingId !== bookingId);
    saveBookings(bookings);
}

function saveDailyReport(bookingId) {
    const textarea = document.getElementById(`report-${bookingId}`);
    const reportText = textarea.value.trim();
    const bookings = getBookings().map(item => {
        if (item.bookingId === bookingId) {
            return { ...item, dailyReport: reportText };
        }
        return item;
    });
    saveBookings(bookings);
    alert(`บันทึกรายงานการดูแลของรหัส ${bookingId} เรียบร้อยแล้วครับ`);
}

function renderDashboard() {
    const bookings = getBookings();

    // 1. อัปเดตการ์ดสรุปตัวเลข
    const totalRevenue = bookings.reduce((sum, item) => sum + (Number(item.totalPrice) || 0), 0);
    const totalCats = bookings.reduce((sum, item) => sum + (Number(item.catCount) || 0), 0);

    document.getElementById('stats-grid').innerHTML = `
        <div class="stat-box">
            <div class="stat-label">จำนวนการจองทั้งหมด</div>
            <div class="stat-value">${bookings.length} รายการ</div>
        </div>
        <div class="stat-box">
            <div class="stat-label">จำนวนน้องแมวในระบบ</div>
            <div class="stat-value">${totalCats} ตัว</div>
        </div>
        <div class="stat-box">
            <div class="stat-label">ยอดจองรวมทั้งหมด</div>
            <div class="stat-value">฿${totalRevenue.toLocaleString()}</div>
        </div>
    `;

    // 2. แสดงตารางการจอง
    const tbody = document.getElementById('booking-tbody');
    if (bookings.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:#646e68; padding:2rem;">ยังไม่มีรายการจองในระบบ ลองทำรายการจองจากหน้าแรกดูครับ</td></tr>`;
    } else {
        tbody.innerHTML = bookings.map(b => `
            <tr>
                <td><strong>${b.bookingId}</strong></td>
                <td>
                    <div>${b.ownerName}</div>
                    <small style="color:#646e68;">โทร: ${b.ownerPhone} | LINE: ${b.ownerLine}</small>
                </td>
                <td>
                    <div><strong>${b.roomName}</strong> (${b.nights} คืน)</div>
                    <small style="color:#646e68;">${b.checkin} → ${b.checkout}</small>
                </td>
                <td>
                    <div><strong>${b.catNames}</strong> (${b.catCount} ตัว)</div>
                    <small style="color:#646e68;">${b.catBreed || '-'}</small>
                </td>
                <td><strong>฿${Number(b.totalPrice).toLocaleString()}</strong></td>
                <td><span class="badge ${getBadgeClass(b.status)}">${b.status}</span></td>
                <td>
                    <button class="btn-action btn-approve" onclick="updateStatus('${b.bookingId}', 'อนุมัติแล้ว')">อนุมัติสลิป</button>
                    <button class="btn-action btn-checkin" onclick="updateStatus('${b.bookingId}', 'กำลังเข้าพัก')">เช็กอิน</button>
                    <button class="btn-action btn-delete" onclick="deleteBooking('${b.bookingId}')">ลบ</button>
                </td>
            </tr>
        `).join('');
    }

    // 3. แสดงการ์ดดูแลรายวัน
    const careList = document.getElementById('care-list');
    if (bookings.length === 0) {
        careList.innerHTML = `<p style="color:#646e68;">ยังไม่มีข้อมูลน้องแมวที่ต้องดูแล</p>`;
    } else {
        careList.innerHTML = bookings.map(b => `
            <div class="care-box">
                <h4>🐱 ${b.catNames} <small style="font-weight:400; color:#646e68;">(${b.roomName} | ${b.bookingId})</small></h4>
                <div class="care-note-text">
                    <strong>ข้อควรระวัง / นิสัย:</strong> ${b.catNotes || 'ไม่มีบันทึกเพิ่มเติม'}
                </div>
                <textarea id="report-${b.bookingId}" rows="2" placeholder="พิมพ์บันทึกการกิน การขับถ่าย หรืออารมณ์น้องแมววันนี้...">${b.dailyReport || ''}</textarea>
                <button class="btn-primary" style="padding: 0.45rem 1rem; font-size: 0.85rem;" onclick="saveDailyReport('${b.bookingId}')">บันทึกรายงาน</button>
            </div>
        `).join('');
    }
}

document.getElementById('btn-clear-all').addEventListener('click', () => {
    if (!confirm('ต้องการล้างข้อมูลการจองทั้งหมดในระบบใช่หรือไม่ครับ?')) return;
    localStorage.removeItem('allBookings');
    renderDashboard();
});

renderDashboard();