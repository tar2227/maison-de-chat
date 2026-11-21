const bookingDraft = JSON.parse(localStorage.getItem('selectedBooking'));

if (!bookingDraft) {
    alert('ไม่พบข้อมูลการเลือกห้อง กรุณาเลือกห้องจากผังตู้พักแมวก่อนครับ');
    window.location.href = 'index.html';
}

const diffTime = Math.abs(new Date(bookingDraft.checkout) - new Date(bookingDraft.checkin));
const nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
const baseRoomTotal = bookingDraft.roomPrice * nights;

let totalAmount = baseRoomTotal;
let catPhotoBase64 = ''; // เก็บไฟล์รูปหน้าน้องแมว

// แปลงรูปหน้าน้องแมวเป็น Base64 เพื่อนำไปแสดงในตู้กระจกหน้าแรก
const catPhotoInput = document.getElementById('cat-photo-file');
if (catPhotoInput) {
    catPhotoInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                catPhotoBase64 = event.target.result;
            };
            reader.readAsDataURL(file);
        }
    });
}

function updateSummary() {
    let addonTotal = 0;
    let addonHtml = '';

    document.querySelectorAll('.addon-check:checked').forEach(item => {
        const price = parseInt(item.dataset.price);
        const name = item.dataset.name;
        addonTotal += price;
        addonHtml += `<div class="sum-line"><span>+ ${name}</span><span>฿${price.toLocaleString()}</span></div>`;
    });

    totalAmount = baseRoomTotal + addonTotal;

    document.getElementById('summary-box').innerHTML = `
        <div class="sum-line"><span>หมายเลขห้อง:</span><strong>${bookingDraft.roomNo} (${bookingDraft.roomName})</strong></div>
        <div class="sum-line"><span>เช็กอิน:</span><span>${bookingDraft.checkin}</span></div>
        <div class="sum-line"><span>เช็กเอาท์:</span><span>${bookingDraft.checkout}</span></div>
        <div class="sum-line"><span>จำนวน:</span><span>${nights} คืน / แมว ${bookingDraft.catCount} ตัว</span></div>
        <hr style="border-color: rgba(255,255,255,0.1); margin: 0.8rem 0;">
        <div class="sum-line"><span>ค่าห้องพัก (${nights} คืน)</span><span>฿${baseRoomTotal.toLocaleString()}</span></div>
        ${addonHtml}
        <div class="sum-total"><span>ยอดชำระสุทธิ</span><span>฿${totalAmount.toLocaleString()}</span></div>
    `;
}

document.querySelectorAll('.addon-check').forEach(checkbox => {
    checkbox.addEventListener('change', updateSummary);
});

document.getElementById('vaccine-file').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            const img = document.getElementById('vaccine-preview');
            img.src = event.target.result;
            img.classList.remove('hidden');
        };
        reader.readAsDataURL(file);
    }
});

document.getElementById('booking-form').addEventListener('submit', function(e) {
    e.preventDefault();

    const selectedAddons = [];
    document.querySelectorAll('.addon-check:checked').forEach(item => {
        selectedAddons.push(item.dataset.name);
    });

    const newBooking = {
        bookingId: 'BK-' + Math.floor(1000 + Math.random() * 9000),
        roomNo: bookingDraft.roomNo,
        roomName: bookingDraft.roomName,
        checkin: bookingDraft.checkin,
        checkout: bookingDraft.checkout,
        nights: nights,
        catCount: bookingDraft.catCount,
        ownerName: document.getElementById('owner-name').value,
        ownerPhone: document.getElementById('owner-phone').value,
        ownerLine: document.getElementById('owner-line').value,
        catNames: document.getElementById('cat-names').value,
        catBreed: document.getElementById('cat-breed').value,
        catNotes: document.getElementById('cat-notes').value,
        catPhoto: catPhotoBase64,
        addons: selectedAddons,
        totalPrice: totalAmount,
        status: 'รอตรวจสอบสลิป',
        dailyReport: ''
    };

    const allBookings = JSON.parse(localStorage.getItem('allBookings')) || [];
    allBookings.push(newBooking);
    localStorage.setItem('allBookings', JSON.stringify(allBookings));

    alert(`สำรองห้อง ${newBooking.roomNo} สำเร็จ! รหัสการจองของคุณคือ ${newBooking.bookingId}`);
    window.location.href = 'index.html';
});

updateSummary();