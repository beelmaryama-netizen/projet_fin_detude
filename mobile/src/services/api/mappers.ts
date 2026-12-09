import type {
  AddressDto,
  RequestDto,
  QuoteDto,
  AppointmentDto,
  MissionDto,
} from './dto';
import type {
  ClientAddress,
  ClientRequest,
  ClientQuote,
} from '../../features/client/types/client';
import type { ClientReservation } from '../../features/client/types/reservation';
import type { EmployeeMission } from '../../features/employee/types/employee';
import {
  emptyBusinessDetails,
  establishmentTypes,
  businessZones,
} from '../../features/requests/types/business';
import {
  emptyResidentialDetails,
  emptySchedule,
  type RequestDetails,
} from '../../features/requests/types/request';
import { categoryTitle } from '../../features/requests/data/requestCategories';
export function addressFrom(dto: AddressDto): ClientAddress {
  return {
    id: dto.id,
    label:
      dto.label === 'Maison' || dto.label === 'Travail' ? dto.label : 'Autre',
    street: dto.line1,
    unit: dto.line2 ?? '',
    city: dto.city,
    province: dto.province,
    postalCode: dto.postalCode,
    accessNotes: dto.accessNotes ?? '',
    isDefault: !!dto.isDefault,
  };
}
export const addressText = (dto: AddressDto) =>
  [dto.line1, dto.line2, dto.city, dto.province, dto.postalCode]
    .filter(Boolean)
    .join(', ');
export function torontoParts(iso: string) {
  if (!iso) return { date: '', time: '' };
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Toronto',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(iso));
  const part = (type: string) =>
    parts.find((p) => p.type === type)?.value ?? '';
  return {
    date: part('year') + '-' + part('month') + '-' + part('day'),
    time: part('hour') + ':' + part('minute'),
  };
}
export function toInstant(date: string, time: string) {
  const wanted = Date.parse(date + 'T' + time + ':00Z');
  let guess = wanted;
  for (let i = 0; i < 3; i++) {
    const p = torontoParts(new Date(guess).toISOString());
    guess += wanted - Date.parse(p.date + 'T' + p.time + ':00Z');
  }
  return new Date(guess).toISOString();
}
function requestDetailsFrom(dto: RequestDto): RequestDetails {
  const ui = dto.uiDetails;
  const documents = dto.documents ?? [];
  if (dto.requestType === 'OTHER') {
    return { category: 'OTHER', other: { description: dto.description ?? '' }, documents };
  }
  const residential = dto.residentialDetails;
  if (dto.requestType === 'RESIDENTIAL') {
    if (ui?.category === 'RESIDENTIAL' && ui.residential)
      return { category: ui.category, residential: ui.residential };
    return {
      category: 'RESIDENTIAL',
      residential: {
        ...emptyResidentialDetails(),
        propertyType: residential?.housingType === 'OTHER' ? 'HOUSE' : residential?.housingType ?? 'HOUSE',
        bedrooms: residential?.bedrooms ?? 0,
        bathrooms: residential?.bathrooms ?? 0,
        floors: residential?.floors ?? 1,
        areaSqft: String(residential?.areaSqft ?? ''),
        hasPets: residential?.hasPets ?? false,
        description: dto.description ?? residential?.specialNotes ?? '',
      },
    };
  }
  if (ui && 'business' in ui && ui.business)
    return { category: ui.category, business: ui.business, documents };

  const business = dto.businessDetails;
  const frequency = {
    ONE_TIME: 'Ponctuel',
    WEEKLY: 'Hebdomadaire',
    DAILY: 'Quotidien',
    CUSTOM: 'Personnalisé',
  } as const;
  return {
    category: 'COMMERCIAL',
    business: {
      ...emptyBusinessDetails(),
      establishmentType: establishmentTypes.find(type => type === business?.businessType) ?? 'Autre',
      companyName: business?.companyName ?? '',
      areaSqft: String(business?.areaSqft ?? ''),
      siteAddress: addressText(dto.address),
      zones: businessZones.filter(zone => business?.areasToClean?.includes(zone)),
      description: business?.scopeDescription ?? '',
      constraints: business?.constraints ?? '',
      frequency: frequency[business?.frequency as keyof typeof frequency] ?? 'Ponctuel',
    },
    documents,
  };
}

export function requestFrom(dto: RequestDto): ClientRequest {
  const details = requestDetailsFrom(dto);
  const statuses: Record<string, ClientRequest['status']> = {
    NEW: 'NEW',
    UNDER_REVIEW: 'IN_REVIEW',
    AWAITING_CLIENT: 'QUOTED',
    SCHEDULING: 'ACCEPTED',
    ACTIVE: 'ACCEPTED',
    COMPLETED: 'CLOSED',
    CLOSED: 'CLOSED',
    CANCELLED: 'CANCELLED',
  };
  return {
    ...details,
    id: dto.id,
    serviceTitle: categoryTitle(details.category),
    createdAt: dto.createdAt,
    status: statuses[dto.status] ?? 'NEW',
    photos: (dto.photos ?? []).map((p) => ({
      id: p.id,
      uri: p.url,
      name: p.caption ?? 'Photo',
    })),
    address: addressFrom(dto.address),
    schedule: dto.uiDetails?.schedule ?? {
      ...emptySchedule(),
      addressId: dto.address.id,
      availabilities: (dto.availabilities ?? []).map((a) => ({
        date: torontoParts(a.startAt).date,
        slot: 'CUSTOM',
        startTime: torontoParts(a.startAt).time,
        endTime: torontoParts(a.endAt).time,
      })),
    },
    history: [
      { at: dto.createdAt, label: 'Demande créée' },
      { at: dto.updatedAt, label: 'État du dossier mis à jour' },
    ],
  };
}
export function quoteFrom(dto: QuoteDto, dossier: ClientRequest): ClientQuote {
  const status: Record<string, ClientQuote['status']> = {
    SENT: 'PENDING',
    ACCEPTED: 'ACCEPTED',
    REJECTED: 'REJECTED',
    EXPIRED: 'EXPIRED',
    SUPERSEDED: 'EXPIRED',
  };
  return {
    id: dto.id,
    requestId: dto.requestId,
    serviceTitle: dossier.serviceTitle,
    address: dossier.address
      ? [dossier.address.street, dossier.address.city].join(', ')
      : '',
    status: status[dto.status] ?? 'EXPIRED',
    employeeCount: dto.employeesNeeded,
    durationHours: (dto.estimatedMinutes ?? 0) / 60,
    startAt: dto.proposedStart ?? '',
    endAt: dto.proposedEnd ?? '',
    expiresAt: dto.expiresAt ?? '',
    lines: dto.items.map((i) => ({
      label: i.description,
      cents: Math.round(Number(i.lineTotal) * 100),
    })),
    taxes: [{ label: 'TPS + TVQ', cents: Math.round(Number(dto.taxes) * 100) }],
    totalCents: Math.round(Number(dto.total) * 100),
    adminNote: dto.notes ?? '',
  };
}
const otherServiceTitle = 'Entretien sur mesure';

export function appointmentFrom(dto: AppointmentDto): ClientReservation {
  return {
    id: dto.id,
    requestId: dto.requestId,
    quoteId: dto.acceptedQuoteId,
    status:
      dto.status === 'PENDING_CONFIRMATION'
        ? 'PENDING'
        : (dto.status as ClientReservation['status']),
    startAt: dto.scheduledStart ?? '',
    endAt: dto.scheduledEnd ?? '',
    timeZone: 'America/Toronto',
    serviceTitle:
      dto.request.requestType === 'RESIDENTIAL'
        ? 'Résidentiel'
        : dto.request.requestType === 'OTHER'
          ? otherServiceTitle
          : 'Entretien d’établissement',
    address: addressText(dto.request.address),
    instructions: dto.clientNotes ?? '',
    summary: dto.request.requestType === 'OTHER' ? dto.request.description ?? '' : '',
    cancellationDeadline: dto.scheduledStart
      ? new Date(Date.parse(dto.scheduledStart) - 86400000).toISOString()
      : '',
    team: dto.team,
    completedAt: dto.completedAt,
    report: dto.report,
  };
}
export function missionFrom(dto: MissionDto): EmployeeMission {
  const r = dto.appointment.request;
  return {
    id: dto.id,
    title:
      r.requestType === 'RESIDENTIAL'
        ? 'Entretien résidentiel'
        : r.requestType === 'OTHER'
          ? otherServiceTitle
          : 'Entretien d’établissement',
    status: dto.status as EmployeeMission['status'],
    startAt: dto.appointment.scheduledStart ?? '',
    endAt: dto.appointment.scheduledEnd ?? '',
    address: addressText(r.address),
    description: r.description ?? '',
    accessNotes: r.address.accessNotes ?? '',
    instructions: [dto.internalInstructions, dto.appointment.clientNotes]
      .filter(Boolean)
      .join('\n'),
    team: dto.assignments.map(
      (a) => a.employee.firstName + ' ' + a.employee.lastName,
    ),
    checklist: dto.checklistItems,
    photos: dto.photos
      .filter((p) => p.photoType === 'BEFORE' || p.photoType === 'AFTER')
      .map((p) => ({
        id: p.id,
        uri: p.url,
        phase: p.photoType as 'BEFORE' | 'AFTER',
        createdAt: p.createdAt,
      })),
    clientPhotos: (r.photos ?? []).map((p) => ({
      id: p.id,
      uri: p.url,
      name: p.caption ?? 'Photo client',
    })),
    requiresBeforePhotos: dto.requiresBeforePhotos,
    requiresAfterPhotos: dto.requiresAfterPhotos,
    startedAt: dto.startedAt ?? undefined,
    completedAt: dto.completedAt ?? undefined,
    report: dto.report ?? undefined,
    incident: dto.incident ?? undefined,
  };
}
