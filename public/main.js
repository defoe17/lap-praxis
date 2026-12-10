const form = document.querySelector('#request-form');
const companyField = document.querySelector('#company-field');
const fields = form.elements;
const status = document.querySelector('#status');
const submit = form.querySelector('button');
function updateCompany() {
  const isBusiness = fields.role.value === 'betrieb';
  companyField.hidden = !isBusiness;
  fields.company.disabled = !isBusiness;
  fields.company.required = isBusiness;
}
const params = new URLSearchParams(location.search);
for (const name of ['role', 'course', 'format']) {
  const field = fields.namedItem(name);
  const value = params.get(name);
  if (Array.from(field.options).some((option) => option.value === value)) {
    field.value = value;
  }
}
fields.role.addEventListener('change', updateCompany);
updateCompany();
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  submit.disabled = true;
  status.textContent = 'Deine Anfrage wird gesendet …';
  status.dataset.error = 'false';
  try {
    const response = await fetch('/api/anfragen', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
      signal: AbortSignal.timeout(15000)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Anfrage konnte nicht gesendet werden.');
    form.reset();
    updateCompany();
    status.textContent = 'Danke! Deine Anfrage ist angekommen.';
  } catch (error) {
    status.dataset.error = 'true';
    status.textContent = error.name === 'TimeoutError'
      ? 'Die Antwort dauert länger als erwartet. Bitte versuche es später erneut.'
      : 'Deine Anfrage konnte nicht gesendet werden. Bitte prüfe deine Angaben und versuche es erneut.';
  } finally {
    submit.disabled = false;
  }
});