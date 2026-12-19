const DEFAULT_SELECTION = {
    roomNo: 'NO.1',
    roomName: 'Le Petit Suite',
    roomPrice: 450,
    checkin: '',
    checkout: '',
    catCount: 1
};

function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function addDaysISO(dateStr, days) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d + days);
    const yy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    return `${yy}-${mm}-${dd}`;
}

function calcNights(checkin, checkout) {
    if (!checkin || !checkout) return 1;
    const [y1, m1, d1] = checkin.split('-').map(Number);
    const [y2, m2, d2] = checkout.split('-').map(Number);
    const start = new Date(y1, m1 - 1, d1);
    const end = new Date(y2, m2 - 1, d2);
    const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
}

const rawSelection = JSON.parse(localStorage.getItem('selectedBooking'));
const selection = Object.assign({}, DEFAULT_SELECTION, rawSelection || {});

if (!selection.checkin) {
    selection.checkin = getTodayISO();
}
if (!selection.checkout) {
    selection.checkout = addDaysISO(selection.checkin, 1);
}

const catCount = Math.min(4, Math.max(1, parseInt(selection.catCount, 10) || 1));
const nights = calcNights(selection.checkin, selection.checkout);
const roomTotal = (Number(selection.roomPrice) || 450) * nights;

// เก็บรูปของแมวแต่ละตัวตาม index [0..catCount-1]
const catPhotosData = new Array(catCount).fill('');

function renderCatFormCards() {
    const container = document.getElementById('cats-form-list');
    container.innerHTML = '';

    for (let i = 0; i < catCount; i++) {
        const card = document.createElement('div');
        card.className = 'cat-entry-card';
        card.innerHTML = `
            <div class="cat-preview-circle" id="cat-preview-${i}">CAT ${i + 1}</div>
            <div class="cat-entry-fields">
                <div class="cat-entry-header">ผู้เข้าพักลำดับที่ ${i + 1}</div>
                <div class="field-box" style="margin-bottom: 0;">
                    <label for="cat-name-${i}">ชื่อแมว *</label>
                    <input type="text" id="cat-name-${i}" required placeholder="เช่น วีว่า">
                </div>
                <div class="field-box" style="margin-bottom: 0;">
                    <label for="cat-photo-${i}">รูปหน้าแมว (ตัวที่ ${i + 1})</label>
                    <input type="file" id="cat-photo-${i}" accept="image/*">
                </div>
            </div>
        `;
        container.appendChild(card);

        const fileInput = card.querySelector(`#cat-photo-${i}`);
        fileInput.addEventListener('change', (e) => handleCatPhotoChange(e, i));
    }
}

// ย่อรูปภาพก่อนเก็บลง localStorage เพื่อลดโอกาสข้อมูลเกิน quota
function compressImageToDataUrl(file, maxSize = 320, quality = 0.78) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (ev) => {
            const img = new Image();
            img.onload = () => {
                let width = img.width;
                let height = img.height;

                if (width > height && width > maxSize) {
                    height = Math.round((height * maxSize) / width);
                    width = maxSize;
                } else if (height >= width && height > maxSize) {
                    width = Math.round((width * maxSize) / height);
                    height = maxSize;
                }

                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', quality));
            };
            img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
    });
}

async function handleCatPhotoChange(event, index) {
    const file = event.target.files && event.target.files[0];
    const previewEl = document.getElementById(`cat-preview-${index}`);

    if (!file) {
        catPhotosData[index] = '';
        previewEl.innerHTML = `CAT ${index + 1}`;
        return;
    }

    const compressedDataUrl = await compressImageToDataUrl(file);
    catPhotosData[index] = compressedDataUrl;
    previewEl.innerHTML = `<img src="${compressedDataUrl}" alt="Cat ${index + 1}">`;
}

function getSelectedAddons() {
    let total = 0;
    const names = [];
    document.querySelectorAll('.addon-check:checked').forEach(chk => {
        total += Number(chk.value) || 0;
        names.push(chk.dataset.name);
    });
    return { total, names };
}

function updateSummary() {
    const addons = getSelectedAddons();
    const grandTotal = roomTotal + addons.total;

    document.getElementById('sum-room-badge').textContent = `${selection.roomNo} • ${selection.roomName}`;
    document.getElementById('sum-checkin').textContent = selection.checkin;
    document.getElementById('sum-checkout').textContent = selection.checkout;
    document.getElementById('sum-nights').textContent = `${nights} คืน`;
    document.getElementById('sum-cat-count').textContent = `${catCount} ตัว`;
    document.getElementById('sum-room-total').textContent = `฿${roomTotal.toLocaleString()}`;
    document.getElementById('sum-addon-total').textContent = `฿${addons.total.toLocaleString()}`;
    document.getElementById('sum-grand-total').textContent = `฿${grandTotal.toLocaleString()}`;
}

document.querySelectorAll('.addon-check').forEach(chk => {
    chk.addEventListener('change', updateSummary);
});

async function compressImageToDataUrl(file, maxSize = 320, quality = 0.78) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onerror = () => resolve('');
        reader.onload = (ev) => {
            const img = new Image();
            img.onerror = () => resolve('');
            img.onload = () => {
                let width = img.width;
                let height = img.height;

                if (width > height && width > maxSize) {
                    height = Math.round((height * maxSize) / width);
                    width = maxSize;
                } else if (height >= width && height > maxSize) {
                    width = Math.round((width * maxSize) / height);
                    height = maxSize;
                }

                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', quality));
            };
            img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
    });
}

async function handleCatPhotoChange(event, index) {
    const file = event.target.files && event.target.files[0];
    const previewEl = document.getElementById(`cat-preview-${index}`);

    if (!file) {
        catPhotosData[index] = '';
        previewEl.innerHTML = `CAT ${index + 1}`;
        return;
    }

    const compressedDataUrl = await compressImageToDataUrl(file);
    catPhotosData[index] = compressedDataUrl;
    previewEl.innerHTML = compressedDataUrl
        ? `<img src="${compressedDataUrl}" alt="Cat ${index + 1}">`
        : `CAT ${index + 1}`;
}

function getSelectedAddons() {
    let total = 0;
    const names = [];
    document.querySelectorAll('.addon-check:checked').forEach(chk => {
        total += Number(chk.value) || 0;
        names.push(chk.dataset.name);
    });
    return { total, names };
}

function updateSummary() {
    const addons = getSelectedAddons();
    const grandTotal = roomTotal + addons.total;

    document.getElementById('sum-room-badge').textContent = `${selection.roomNo} • ${selection.roomName}`;
    document.getElementById('sum-checkin').textContent = selection.checkin;
    document.getElementById('sum-checkout').textContent = selection.checkout;
    document.getElementById('sum-nights').textContent = `${nights} คืน`;
    document.getElementById('sum-cat-count').textContent = `${catCount} ตัว`;
    document.getElementById('sum-room-total').textContent = `฿${roomTotal.toLocaleString()}`;
    document.getElementById('sum-addon-total').textContent = `฿${addons.total.toLocaleString()}`;
    document.getElementById('sum-grand-total').textContent = `฿${grandTotal.toLocaleString()}`;
}

document.querySelectorAll('.addon-check').forEach(chk => {
    chk.addEventListener('change', updateSummary);
});

document.getElementById('booking-form').addEventListener('submit', (e) => {
    e.preventDefault();

    const cats = [];
    for (let i = 0; i < catCount; i++) {
        const nameInput = document.getElementById(`cat-name-${i}`);
        const catName = (nameInput ? nameInput.value : '').trim() || `แมวตัวที่ ${i + 1}`;
        cats.push({
            name: catName,
            photo: catPhotosData[i] || ''
        });
    }

    const addons = getSelectedAddons();
    const bookingId = 'MDC-' + Date.now();
    const newBooking = {
        id: bookingId,
        bookingId,
        status: 'รอตรวจสอบสลิป',
        roomNo: selection.roomNo,
        roomName: selection.roomName,
        checkin: selection.checkin,
        checkout: selection.checkout,
        nights,
        catCount,
        cats,
        catNames: cats.map(c => c.name).join(', '),
        catPhoto: cats[0] ? cats[0].photo : '',
        ownerName: document.getElementById('owner-name').value.trim(),
        ownerPhone: document.getElementById('owner-phone').value.trim(),
        ownerLine: document.getElementById('owner-line').value.trim(),
        note: document.getElementById('booking-note').value.trim(),
        addons: addons.names,
        totalPrice: roomTotal + addons.total,
        createdAt: new Date().toISOString()
    };

    try {
        const existing = JSON.parse(localStorage.getItem('allBookings')) || [];
        existing.push(newBooking);
        localStorage.setItem('allBookings', JSON.stringify(existing));
        localStorage.setItem('activeCabinetFilter', JSON.stringify({
            checkin: selection.checkin,
            checkout: selection.checkout,
            catCount
        }));
        localStorage.removeItem('selectedBooking');

        alert(`บันทึกการจองห้อง ${selection.roomNo} เรียบร้อยแล้วครับ`);
        window.location.href = 'index.html';
    } catch (err) {
        alert('ไม่สามารถบันทึกลงหน่วยความจำเบราว์เซอร์ได้ อาจเนื่องจากขนาดรูปภาพรวมกันใหญ่เกินไป ลองเลือกรูปขนาดเล็กลงครับ');
    }
});

renderCatFormCards();
updateSummary();
