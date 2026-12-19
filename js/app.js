// กำหนดห้องพักทั้งหมด 8 ห้อง (ชั้นบน 4 ห้อง, ชั้นล่าง 4 ห้อง)
const cabinetRooms = [
    { roomNo: 'NO.1', name: 'Le Petit Suite', maxCats: 2, price: 450 },
    { roomNo: 'NO.2', name: 'Le Petit Suite', maxCats: 2, price: 450 },
    { roomNo: 'NO.3', name: 'Jardin Deluxe', maxCats: 3, price: 690 },
    { roomNo: 'NO.4', name: 'Jardin Deluxe', maxCats: 3, price: 690 },
    { roomNo: 'NO.5', name: 'Le Petit Suite', maxCats: 2, price: 450 },
    { roomNo: 'NO.6', name: 'Jardin Deluxe', maxCats: 3, price: 690 },
    { roomNo: 'NO.7', name: 'Château Royal', maxCats: 4, price: 1090 },
    { roomNo: 'NO.8', name: 'Château Royal', maxCats: 4, price: 1090 }
];

const thaiMonths = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

let currentCalDate = new Date();
let activeCarouselTimers = [];

function getSavedBookings() {
    try {
        return JSON.parse(localStorage.getItem('allBookings')) || [];
    } catch {
        return [];
    }
}

function isActiveBooking(b) {
    const status = String(b.status || '').trim();
    return status !== 'ยกเลิก' && status !== 'เช็กเอาท์แล้ว';
}

function parseLocalDate(dateStr) {
    if (!dateStr) return new Date(NaN);
    const [year, month, day] = dateStr.split('-').map(Number);
    return new Date(year, month - 1, day);
}

function isDateOverlap(newStartStr, newEndStr, bookedStartStr, bookedEndStr) {
    if (!newStartStr || !newEndStr || !bookedStartStr || !bookedEndStr) return false;
    const newStart = parseLocalDate(newStartStr);
    const newEnd = parseLocalDate(newEndStr);
    const bookedStart = parseLocalDate(bookedStartStr);
    const bookedEnd = parseLocalDate(bookedEndStr);
    if ([newStart, newEnd, bookedStart, bookedEnd].some(d => Number.isNaN(d.getTime()))) return false;
    return newStart < bookedEnd && newEnd > bookedStart;
}

function getAvailableCountOnDate(dateStr) {
    const targetDate = parseLocalDate(dateStr);
    const bookings = getSavedBookings();
    const occupiedRooms = new Set();

    bookings.forEach(b => {
        if (!isActiveBooking(b)) return;
        if (!b.checkin || !b.checkout || !b.roomNo) return;
        const bStart = parseLocalDate(b.checkin);
        const bEnd = parseLocalDate(b.checkout);
        if (targetDate >= bStart && targetDate < bEnd) {
            occupiedRooms.add(b.roomNo);
        }
    });

    return cabinetRooms.length - occupiedRooms.size;
}

function formatDateISO(year, monthIndex, day) {
    const m = String(monthIndex + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
}

function getTodayStart() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function getTodayISO() {
    const t = getTodayStart();
    return formatDateISO(t.getFullYear(), t.getMonth(), t.getDate());
}

function getTomorrowISO() {
    const t = getTodayStart();
    t.setDate(t.getDate() + 1);
    return formatDateISO(t.getFullYear(), t.getMonth(), t.getDate());
}

function renderCalendar() {
    const year = currentCalDate.getFullYear();
    const month = currentCalDate.getMonth();

    const titleEl = document.getElementById('calendar-month-title');
    if (titleEl) titleEl.textContent = `${thaiMonths[month]} ${year}`;

    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const daysContainer = document.getElementById('calendar-days');
    if (!daysContainer) return;
    daysContainer.innerHTML = '';

    for (let i = 0; i < firstDayIndex; i++) {
        const emptyCell = document.createElement('div');
        emptyCell.className = 'cal-day empty';
        daysContainer.appendChild(emptyCell);
    }

    const todayStart = getTodayStart();

    for (let day = 1; day <= daysInMonth; day++) {
        const cellDate = new Date(year, month, day);
        const dateStr = formatDateISO(year, month, day);
        const isPast = cellDate < todayStart;
        const isToday = cellDate.getTime() === todayStart.getTime();
        const freeCount = getAvailableCountOnDate(dateStr);

        const cell = document.createElement('div');
        let statusClass = 'free';
        let statusText = `ว่าง ${freeCount} ห้อง`;

        if (isPast) {
            statusClass = 'past';
            statusText = 'ผ่านไปแล้ว';
        } else if (freeCount === 0) {
            statusClass = 'full';
            statusText = 'เต็มแล้ว';
        } else if (freeCount <= 4) {
            statusClass = 'limited';
            statusText = `ว่าง ${freeCount} ห้อง`;
        }

        cell.className = `cal-day ${statusClass}${isToday ? ' today' : ''}`;
        cell.innerHTML = `
            <span class="day-num">${day}</span>
            <span class="day-status">${statusText}</span>
        `;

        if (!isPast && freeCount > 0) {
            cell.onclick = () => {
                const nextDay = new Date(year, month, day + 1);
                const nextDateStr = formatDateISO(nextDay.getFullYear(), nextDay.getMonth(), nextDay.getDate());

                const checkinEl = document.getElementById('checkin-date');
                const checkoutEl = document.getElementById('checkout-date');
                const catCountEl = document.getElementById('cat-count');
                if (checkinEl) checkinEl.value = dateStr;
                if (checkoutEl) checkoutEl.value = nextDateStr;

                const count = parseInt(catCountEl ? catCountEl.value : '1', 10) || 1;
                renderCabinet(count, dateStr, nextDateStr);

                const mapEl = document.getElementById('condo-map');
                if (mapEl) mapEl.scrollIntoView({ behavior: 'smooth' });
            };
        }

        daysContainer.appendChild(cell);
    }
}

document.getElementById('prev-month')?.addEventListener('click', () => {
    currentCalDate.setMonth(currentCalDate.getMonth() - 1);
    renderCalendar();
});

document.getElementById('next-month')?.addEventListener('click', () => {
    currentCalDate.setMonth(currentCalDate.getMonth() + 1);
    renderCalendar();
});

function findBookingForRoom(roomNo, checkin, checkout) {
    const bookings = getSavedBookings();
    return bookings.find(b => {
        if (!isActiveBooking(b)) return false;
        if (b.roomNo !== roomNo) return false;
        if (!checkin || !checkout) return true;
        return isDateOverlap(checkin, checkout, b.checkin, b.checkout);
    });
}

function getBookingCatList(booking) {
    if (Array.isArray(booking.cats) && booking.cats.length > 0) {
        return booking.cats.map((c, idx) => ({
            name: (c.name && c.name.trim()) ? c.name.trim() : `แมวตัวที่ ${idx + 1}`,
            photo: c.photo || ''
        }));
    }

    const fallbackNames = (booking.catNames || 'มีผู้เข้าพัก')
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);

    const count = Math.max(fallbackNames.length, parseInt(booking.catCount, 10) || 1);
    const list = [];

    for (let i = 0; i < count; i++) {
        list.push({
            name: fallbackNames[i] || fallbackNames[0] || `แมวตัวที่ ${i + 1}`,
            photo: i === 0 ? (booking.catPhoto || '') : ''
        });
    }
    return list;
}

function clearCarouselTimers() {
    activeCarouselTimers.forEach(timerId => clearInterval(timerId));
    activeCarouselTimers = [];
}

function renderCabinet(catCount = 1, checkin = '', checkout = '') {
    clearCarouselTimers();

    const grid = document.getElementById('cabinet-grid');
    const dateLabel = document.getElementById('selected-date-label');
    if (!grid) return;
    grid.innerHTML = '';

    if (dateLabel) {
        if (checkin && checkout) {
            dateLabel.innerHTML = `สถานะห้องพักช่วงวันที่ <strong>${checkin}</strong> ถึง <strong>${checkout}</strong>`;
        } else {
            dateLabel.textContent = 'แสดงสถานะห้องพักทั้งหมด เลือกวันที่หรือคลิกวันที่ในปฏิทินเพื่อตรวจสอบห้องว่าง';
        }
    }

    cabinetRooms.forEach(room => {
        const activeBooking = findBookingForRoom(room.roomNo, checkin, checkout);
        const isTooSmall = room.maxCats < catCount;

        const pod = document.createElement('div');

        if (activeBooking) {
            pod.className = 'cat-pod occupied';
            const catList = getBookingCatList(activeBooking);

            const slidesHtml = catList.map((cat, idx) => {
                const content = cat.photo
                    ? `<img src="${cat.photo}" alt="${cat.name}">`
                    : `CAT ${idx + 1}`;
                return `<div class="cat-slide">${content}</div>`;
            }).join('');

            const dotsHtml = catList.length > 1
                ? catList.map((_, idx) => `<span class="cat-dot ${idx === 0 ? 'active' : ''}"></span>`).join('')
                : '';

            pod.innerHTML = `
                <div class="pod-number">${room.roomNo} • ไม่ว่าง</div>
                <div class="cat-carousel">
                    <div class="cat-viewport">
                        <div class="cat-track">${slidesHtml}</div>
                    </div>
                    <div class="cat-dots">${dotsHtml}</div>
                </div>
                <div class="cat-nameplate">${catList[0].name}</div>
                <div class="occupied-sub">${activeBooking.checkin} - ${activeBooking.checkout}</div>
            `;

            if (catList.length > 1) {
                let currentIndex = 0;
                const track = pod.querySelector('.cat-track');
                const dots = pod.querySelectorAll('.cat-dot');
                const nameplate = pod.querySelector('.cat-nameplate');

                const timerId = setInterval(() => {
                    currentIndex = (currentIndex + 1) % catList.length;
                    track.style.transform = `translateX(-${currentIndex * 100}%)`;
                    nameplate.textContent = catList[currentIndex].name;

                    dots.forEach((dot, i) => {
                        dot.classList.toggle('active', i === currentIndex);
                    });
                }, 2800);

                activeCarouselTimers.push(timerId);
            }
        } else if (isTooSmall) {
            pod.className = 'cat-pod disabled';
            pod.innerHTML = `
                <div class="pod-number">${room.roomNo}</div>
                <div class="pod-title">${room.name}</div>
                <div class="pod-meta">รองรับสูงสุด ${room.maxCats} ตัว</div>
                <div class="pod-price-tag" style="background:#8b867e; color:#ffffff;">ความจุไม่เพียงพอ</div>
            `;
        } else {
            pod.className = 'cat-pod available';
            pod.onclick = () => selectPod(room);
            pod.innerHTML = `
                <div class="pod-number">${room.roomNo} • ว่าง</div>
                <div class="pod-title">${room.name}</div>
                <div class="pod-meta">รองรับสูงสุด ${room.maxCats} ตัว</div>
                <div class="pod-price-tag">฿${room.price.toLocaleString()} / คืน</div>
            `;
        }

        grid.appendChild(pod);
    });
}

function selectPod(room) {
    const checkin = document.getElementById('checkin-date')?.value || '';
    const checkout = document.getElementById('checkout-date')?.value || '';
    const catCount = document.getElementById('cat-count')?.value || '1';

    if (!checkin || !checkout) {
        alert('กรุณาเลือกวัน Check-in และ Check-out หรือคลิกเลือกวันบนปฏิทินก่อนครับ');
        return;
    }
    if (parseLocalDate(checkout) <= parseLocalDate(checkin)) {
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

document.getElementById('btn-search')?.addEventListener('click', () => {
    const count = parseInt(document.getElementById('cat-count')?.value || '1', 10) || 1;
    const checkin = document.getElementById('checkin-date')?.value || '';
    const checkout = document.getElementById('checkout-date')?.value || '';

    if (checkin && checkout && parseLocalDate(checkout) <= parseLocalDate(checkin)) {
        alert('วัน Check-out ต้องอยู่หลังวัน Check-in อย่างน้อย 1 คืนครับ');
        return;
    }
    localStorage.setItem('activeCabinetFilter', JSON.stringify({ checkin, checkout, catCount: count }));
    renderCabinet(count, checkin, checkout);
});

const todayISO = getTodayISO();
const tomorrowISO = getTomorrowISO();
const todayStart = getTodayStart();

const checkinInput = document.getElementById('checkin-date');
const checkoutInput = document.getElementById('checkout-date');
const catCountInput = document.getElementById('cat-count');

if (checkinInput) checkinInput.min = todayISO;
if (checkoutInput) checkoutInput.min = tomorrowISO;

checkinInput?.addEventListener('change', () => {
    if (!checkinInput.value || !checkoutInput) return;
    const nextDay = parseLocalDate(checkinInput.value);
    nextDay.setDate(nextDay.getDate() + 1);
    const nextISO = formatDateISO(nextDay.getFullYear(), nextDay.getMonth(), nextDay.getDate());
    checkoutInput.min = nextISO;
    if (!checkoutInput.value || parseLocalDate(checkoutInput.value) <= parseLocalDate(checkinInput.value)) {
        checkoutInput.value = nextISO;
    }
});

let savedFilter = null;
try {
    savedFilter = JSON.parse(localStorage.getItem('activeCabinetFilter') || 'null');
} catch {
    savedFilter = null;
}

const hasValidSavedFilter =
    savedFilter &&
    savedFilter.checkin &&
    savedFilter.checkout &&
    parseLocalDate(savedFilter.checkin) >= todayStart &&
    parseLocalDate(savedFilter.checkout) > parseLocalDate(savedFilter.checkin);

const initialCheckin = hasValidSavedFilter ? savedFilter.checkin : todayISO;
const initialCheckout = hasValidSavedFilter ? savedFilter.checkout : tomorrowISO;
const initialCatCount = hasValidSavedFilter ? (parseInt(savedFilter.catCount, 10) || 1) : 1;

if (checkinInput) checkinInput.value = initialCheckin;
if (checkoutInput) checkoutInput.value = initialCheckout;
if (catCountInput) catCountInput.value = String(initialCatCount);

renderCalendar();
renderCabinet(initialCatCount, initialCheckin, initialCheckout);
