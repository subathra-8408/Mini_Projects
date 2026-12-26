
document.getElementById('fineForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const result = document.getElementById('result');

  try {
    const res = await fetch('/api/fine', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        dueDate: document.getElementById('dueDate').value,
        returnDate: document.getElementById('returnDate').value
      })
    });

    const data = await res.json();

    result.textContent = res.ok
      ? `Days late: ${data.daysLate} | Fine: ₹${data.fine}`
      : data.error;

  } catch (err) {
    result.textContent = 'Could not reach the server';
  }
});
