// กำหนดห้องพักจริงทั้งหมด 8 ห้อง (ชั้นบน 4 ห้อง, ชั้นล่าง 4 ห้อง)
const cabinetRooms = [
    // ชั้นบน (ห้องมาตรฐาน & วิวสวน)
    { roomNo: 'NO.1', name: 'Le Petit Suite', maxCats: 2, price: 450 },
    { roomNo: 'NO.2', name: 'Le Petit Suite', maxCats: 2, price: 450 },
    { roomNo: 'NO.3', name: 'Jardin Deluxe', maxCats: 3, price: 690 },
    { roomNo: 'NO.4', name: 'Jardin Deluxe', maxCats: 3, price: 690 },
    // ชั้นล่าง (ห้องขนาดใหญ่สำหรับหลายตัว)
    { roomNo: 'NO.5', name: 'Le Petit Suite', maxCats: 2, price: 450 },
    { roomNo: 'NO.6', name: 'Jardin Deluxe', maxCats: 3, price: 690 },
    { roomNo: 'NO.7', name: 'Château Royal', maxCats: 4, price: 1090 },
    { roomNo: 'NO.8', name: 'Château Royal', maxCats: 4, price: 1090 }
];

function getSavedBookings() {
    return JSON.parse(localStorage.getItem('allBookings')) || [];
}

function isDateOverlap(newStartStr, newEndStr, bookedStartStr, bookedEndStr) {
    const newStart = new Date(newStartStr);
    const newEnd = new Date(newEndStr);
    const bookedStart = new Date(bookedStartStr);
    const bookedEnd = new Date(bookedEndStr);
    return newStart < bookedEnd && newEnd > bookedStart;
}

// หาว่าห้องหมายเลขนี้ ถูกจองในช่วงวันที่เลือกหรือยัง
function findBookingForRoom(roomNo, checkin, checkout) {
    const bookings = getSavedBookings();
    return bookings.find(b => {
        if (b.roomNo !== roomNo) return false;
        // หากยังไม่ได้เลือกวันที่ ให้โชว์รายการจองล่าสุดของห้องนั้นเป็นตัวอย่าง
        if (!checkin || !checkout) return true;
        return isDateOverlap(checkin, checkout, b.checkin, b.checkout);
    });
}

function renderCabinet(catCount = 1, checkin = '', checkout = '') {
    const grid = document.getElementById('cabinet-grid');
    grid.innerHTML = '';

    cabinetRooms.forEach(room => {
        const activeBooking = findBookingForRoom(room.roomNo, checkin, checkout);
        const isTooSmall = room.maxCats < catCount;

        const pod = document.createElement('div');

        if (activeBooking) {
            // กรณีมีน้องแมวเข้าพักแล้ว -> แสดงรูปหน้าน้องแมว + ป้ายชื่อ
            pod.className = 'cat-pod occupied';
            const avatarContent = activeBooking.catPhoto
                ? `<img src="${activeBooking.catPhoto}" alt="${activeBooking.catNames}">`
                : `🐱`;

            pod.innerHTML = `
                <div class="pod-number">${room.roomNo} • ไม่ว่าง</div>
                <div class="cat-avatar-frame">${avatarContent}</div>
                <div class="cat-nameplate">🐾 น้อง${activeBooking.catNames}</div>
                <div class="occupied-sub">${activeBooking.checkin} ถึง ${activeBooking.checkout}</div>
            `;
        } else if (isTooSmall) {
            // กรณีจำนวนแมวเกินความจุของห้องนี้
            pod.className = 'cat-pod disabled';
            pod.innerHTML = `
                <div class="pod-number">${room.roomNo}</div>
                <div class="pod-house-icon">🏠</div>
                <div class="pod-title">${room.name}</div>
                <div class="pod-meta">พักได้สูงสุด ${room.maxCats} ตัว</div>
                <div class="pod-price-tag" style="background:#9ca3af; color:#fff;">ขนาดเล็กเกินไป</div>
            `;
        } else {
            // กรณีห้องว่าง -> คลิกเลือกห้องนี้เพื่อจองได้ทันที
            pod.className = 'cat-pod available';
            pod.onclick = () => selectPod(room);
            pod.innerHTML = `
                <div class="pod-number">${room.roomNo} • ว่าง</div>
                <div class="pod-house-icon">🏡</div>
                <div class="pod-title">${room.name}</div>
                <div class="pod-meta">รองรับสูงสุด ${room.maxCats} ตัว</div>
                <div class="pod-price-tag">฿${room.price.toLocaleString()} / คืน</div>
            `;
        }

        grid.appendChild(pod);
    });
}

function selectPod(room) {
    const checkin = document.getElementById('checkin-date').value;
    const checkout = document.getElementById('checkout-date').value;
    const catCount = document.getElementById('cat-count').value;

    if (!checkin || !checkout) {
        alert('กรุณาเลือกวัน Check-in และ Check-out ด้านบนก่อนคลิกเลือกห้องพักครับ');
        return;
    }
    if (new Date(checkout) <= new Date(checkin)) {
        alert('วัน Check-out ต้องอยู่หลังวัน Check-in อย่างน้อย 1 คืนครับ');
        return;
    }

    localStorage.setItem('selectedBooking', JSON.stringify({
        roomNo: room.roomNo,
        roomName: room.name,
        roomPrice: room.price,
        checkin,
        checkout,
        catCount
    }));
    window.location.href = 'booking.html';
}

document.getElementById('btn-search').addEventListener('click', () => {
    const count = parseInt(document.getElementById('cat-count').value);
    const checkin = document.getElementById('checkin-date').value;
    const checkout = document.getElementById('checkout-date').value;

    if (checkin && checkout && new Date(checkout) <= new Date(checkin)) {
        alert('วัน Check-out ต้องอยู่หลังวัน Check-in อย่างน้อย 1 คืนครับ');
        return;
    }
    renderCabinet(count, checkin, checkout);
});

// แสดงผังตู้ห้องแมวทันทีเมื่อเปิดหน้าเว็บ
renderCabinet(1);