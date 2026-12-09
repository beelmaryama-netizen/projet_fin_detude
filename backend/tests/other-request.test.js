import { api, createAddress, createUserWithToken, inDays, prisma, resetDb } from './helpers.js';

beforeEach(resetDb);
afterAll(() => prisma.$disconnect());

const as = (user, method, path) =>
  api()[method]('/api' + path).set('Authorization', 'Bearer ' + user.token);

const otherRequest = (addressId) => ({
  requestType: 'OTHER',
  addressId,
  description: 'Nettoyage après des travaux de rénovation.',
  availabilities: [{ startAt: inDays(3), endAt: inDays(3, 2) }],
  uiDetails: {
    category: 'OTHER',
    schedule: { instructions: 'Utiliser des produits doux.', accessNotes: 'Entrer par le garage.' },
  },
});

test('an Other request keeps its category, attachments and instructions through the full workflow', async () => {
  const client = await createUserWithToken();
  const admin = await createUserWithToken({ role: 'ADMIN' });
  const employee = await createUserWithToken({ role: 'EMPLOYEE' });
  const address = await createAddress(client.user.id);
  const input = { ...otherRequest(address.id), submissionKey: 'other-cycle' };

  const created = await as(client, 'post', '/requests').send(input).expect(201);
  const id = created.body.id;
  const repeated = await as(client, 'post', '/requests').send(input).expect(201);
  expect(repeated.body.id).toBe(id);
  const listing = await as(admin, 'get', '/requests?requestType=OTHER').expect(200);
  expect(listing.body.items.map(item => item.id)).toEqual([id]);

  const document = await as(client, 'post', `/requests/${id}/documents/signature`)
    .send({ name: 'plan.pdf', clientKey: 'plan' }).expect(200);
  const upload = new URL(document.body.uploadUrl);
  await api().post(upload.pathname + upload.search)
    .set('Content-Type', 'application/pdf')
    .send(Buffer.from('%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\n%%EOF'))
    .expect(201);
  const details = await as(admin, 'get', `/requests/${id}`).expect(200);
  expect(details.body).toMatchObject({
    requestType: 'OTHER', description: input.description,
    residentialDetails: null, businessDetails: null,
    documents: [{ name: 'plan.pdf' }],
  });

  await as(admin, 'patch', `/requests/${id}/status`)
    .send({ status: 'UNDER_REVIEW' }).expect(200);
  const slot = { scheduledStart: inDays(3), scheduledEnd: inDays(3, 2) };
  const quote = await as(admin, 'post', `/requests/${id}/quotes`).send({
    items: [{ description: 'Remise en état du sous-sol', qty: 1, unitPrice: 120 }],
    employeesNeeded: 1, proposedStart: slot.scheduledStart, proposedEnd: slot.scheduledEnd,
  }).expect(201);
  await as(admin, 'post', `/quotes/${quote.body.id}/send`).send({}).expect(200);
  await as(client, 'post', `/quotes/${quote.body.id}/accept`).expect(200);

  const bookings = await as(client, 'get', '/appointments').expect(200);
  const booking = bookings.body.find(item => item.requestId === id);
  expect(booking.request).toMatchObject({ requestType: 'OTHER', description: input.description });
  expect(booking.clientNotes).toBe('Utiliser des produits doux.\nEntrer par le garage.');
  await as(admin, 'post', `/appointments/${booking.id}/confirm`).send(slot).expect(200);

  const mission = await as(admin, 'post', '/missions').send({ appointmentId: booking.id }).expect(201);
  const missionId = mission.body.id;
  await as(admin, 'put', `/missions/${missionId}/team`)
    .send({ employeeIds: [employee.user.id] }).expect(200);
  const started = await as(employee, 'post', `/missions/${missionId}/start`).expect(200);
  expect(started.body.appointment.request).toMatchObject({
    requestType: 'OTHER', description: input.description,
  });
  expect(started.body.appointment.clientNotes).toContain('Entrer par le garage.');
  await as(employee, 'post', `/missions/${missionId}/complete`)
    .send({ note: 'Remise en état effectuée.' }).expect(200);
  const completed = await as(client, 'get', `/appointments/${booking.id}`).expect(200);
  expect(completed.body).toMatchObject({ status: 'COMPLETED', report: 'Remise en état effectuée.' });
});

test('an Other request requires an informative description and an address owned by its author', async () => {
  const client = await createUserWithToken();
  const otherClient = await createUserWithToken();
  const address = await createAddress(client.user.id);
  const foreignAddress = await createAddress(otherClient.user.id);
  const input = otherRequest(address.id);
  await as(client, 'post', '/requests').send({ ...input, description: '   bref   ' }).expect(400);
  await as(client, 'post', '/requests').send({ ...input, addressId: foreignAddress.id }).expect(404);
  const created = await as(client, 'post', '/requests').send(input).expect(201);
  await as(otherClient, 'get', `/requests/${created.body.id}`).expect(404);
});
