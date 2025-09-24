// Clear previous QR code container
function clearQRCode() {
  const qrContainer = document.getElementById("qrcodeContainer");
  qrContainer.innerHTML = "";
}

document.getElementById('shortenForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  clearQRCode();

  const longUrl = document.getElementById('longUrl').value.trim();
  const customAlias = document.getElementById('customAlias').value.trim() || undefined;
  const expiryDaysRaw = document.getElementById('expiryDays').value.trim();
  const expiryDays = expiryDaysRaw ? Number(expiryDaysRaw) : undefined;

  const payload = { longUrl };
  if (customAlias) payload.customAlias = customAlias;
  if (expiryDays) payload.expiryDays = expiryDays;

  try {
    const res = await fetch('/api/shorten', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    const out = document.getElementById('result');

    if (!res.ok) {
      out.innerHTML = `<div class="err">Error: ${data.error || JSON.stringify(data)}</div>`;
      return;
    }

    out.innerHTML = `
      <div class="ok">
        Short URL: <a href="${data.shortUrl}" target="_blank">${data.shortUrl}</a><br/>
        Short code: <strong>${data.shortCode}</strong>
      </div>
    `;

    // Generate QR code
    new QRCode(document.getElementById("qrcodeContainer"), {
      text: data.shortUrl,
      width: 128,
      height: 128,
      colorDark : "#000000",
      colorLight : "#ffffff",
      correctLevel : QRCode.CorrectLevel.H
    });

  } catch (err) {
    console.error(err);
    document.getElementById('result').innerHTML = `<div class="err">Error: ${err.message}</div>`;
  }
});

document.getElementById('statsForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const code = document.getElementById('statsCode').value.trim();
  if (!code) return;

  try {
    const res = await fetch(`/api/stats/${encodeURIComponent(code)}`);
    const data = await res.json();
    const box = document.getElementById('statsResult');

    if (!res.ok) {
      box.textContent = 'Error: ' + (data.error || JSON.stringify(data));
      return;
    }

    box.textContent = JSON.stringify(data, null, 2);
  } catch (err) {
    console.error(err);
    document.getElementById('statsResult').textContent = 'Error: ' + err.message;
  }
});
