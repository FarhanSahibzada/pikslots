import request from 'supertest';
import { BUSINESS_ENDPOINTS } from '@pikslots/shared';

import { endpointFor } from '../common/endpoint-path';
import { authHeader, tokenFor } from '../common/auth';
import { setupBusinessTestContext } from './support/business-test-context';
import { createBusiness, getBusiness } from './support/business-fixtures';

const BASE_SETUP = {
  bookAppointmentSectionVisible: true,
  bookClassSectionVisible: true,
  aboutUsSectionVisible: true,
  ourTeamSectionVisible: true,
  servicesSectionVisible: true,
  classesSectionVisible: true,
  showFirstAvailable: true,
  skipTeamSelection: true,
  allowToBookMultipleServices: true,
  bypassTeamMemberSelection: true,
  customerLoginEnabled: true,
  customerLoginRequired: true,
  hidePikslotsBranding: true,
  accordionView: true,
  allowRescheduling: true,
  allowCancellations: true,
  showBookNewButton: true,
  nameEnabled: true,
  nameRequired: true,
  emailEnabled: true,
  emailRequired: true,
  phoneEnabled: true,
  phoneRequired: true,
  addressEnabled: true,
  addressRequired: true,
};

describe(`PATCH ${BUSINESS_ENDPOINTS.UPDATE_BOOKING_SETUP}`, () => {
  const ctx = setupBusinessTestContext();
  let businessId: string;

  beforeAll(async () => {
    const business = await createBusiness(ctx);
    businessId = business.id;
  });

  it('updates booking setup and persists it for real', async () => {
    await request(ctx.app.getHttpServer())
      .patch(endpointFor(BUSINESS_ENDPOINTS.UPDATE_BOOKING_SETUP, businessId))
      .set(
        authHeader(
          await tokenFor(ctx.sessionCacheService, 'Admin', businessId),
        ),
      )
      .send({
        bookAppointmentSectionVisible: true,
        bookClassSectionVisible: true,
        aboutUsSectionVisible: true,
        ourTeamSectionVisible: true,
        servicesSectionVisible: true,
        classesSectionVisible: true,
        showFirstAvailable: true,
        skipTeamSelection: true,
        allowToBookMultipleServices: true,
        bypassTeamMemberSelection: true,
        customerLoginEnabled: true,
        customerLoginRequired: true,
        hidePikslotsBranding: true,
        accordionView: true,
        allowRescheduling: true,
        allowCancellations: true,
        showBookNewButton: true,
        nameEnabled: true,
        nameRequired: true,
        emailEnabled: true,
        emailRequired: true,
        phoneEnabled: true,
        phoneRequired: true,
        addressEnabled: true,
        addressRequired: true,
        customFields: [
          {
            label: 'city',
            enabled: true,
            required: true,
            type: 'text',
          },
        ],
      })
      .expect(200);

    const body = await getBusiness(ctx, businessId);
    const setup = body.data.bookingSetup as { showBookNewButton: boolean };
    expect(setup.showBookNewButton).toBe(true);
  });

  const patch = async (customFields: unknown[]) =>
    request(ctx.app.getHttpServer())
      .patch(endpointFor(BUSINESS_ENDPOINTS.UPDATE_BOOKING_SETUP, businessId))
      .set(
        authHeader(
          await tokenFor(ctx.sessionCacheService, 'Admin', businessId),
        ),
      )
      .send({ ...BASE_SETUP, customFields });

  it('saves every custom field type with select options', async () => {
    await patch([
      { label: 'Notes', enabled: true, required: false, type: 'textarea' },
      { label: 'Agree', enabled: true, required: true, type: 'checkbox' },
      { label: 'Newsletter', enabled: true, required: false, type: 'switch' },
      {
        label: 'Size',
        enabled: true,
        required: true,
        type: 'select',
        options: ['Small', 'Large'],
      },
      { label: 'City', enabled: true, required: false, type: 'text' },
    ]).then((res) => expect(res.status).toBe(200));

    const body = await getBusiness(ctx, businessId);
    const fields = body.data.bookingContactFields as {
      customFields: unknown[];
    };
    expect(fields.customFields).toEqual([
      { label: 'Notes', enabled: true, required: false, type: 'textarea' },
      { label: 'Agree', enabled: true, required: true, type: 'checkbox' },
      { label: 'Newsletter', enabled: true, required: false, type: 'switch' },
      {
        label: 'Size',
        enabled: true,
        required: true,
        type: 'select',
        options: ['Small', 'Large'],
      },
      { label: 'City', enabled: true, required: false, type: 'text' },
    ]);
  });

  it.each([
    [
      'an unknown type',
      [{ label: 'When', enabled: true, required: false, type: 'date' }],
    ],
    ['a missing type', [{ label: 'When', enabled: true, required: false }]],
    [
      'a select without options',
      [{ label: 'Size', enabled: true, required: false, type: 'select' }],
    ],
    [
      'a select with an empty option list',
      [
        {
          label: 'Size',
          enabled: true,
          required: false,
          type: 'select',
          options: [],
        },
      ],
    ],
    [
      'two fields with the same label',
      [
        { label: 'City', enabled: true, required: false, type: 'text' },
        { label: 'city', enabled: true, required: false, type: 'textarea' },
      ],
    ],
    [
      'an empty label',
      [{ label: ' ', enabled: true, required: false, type: 'text' }],
    ],
  ])('rejects %s with 400', async (_name, customFields) => {
    const res = await patch(customFields);
    expect(res.status).toBe(400);
  });
});
