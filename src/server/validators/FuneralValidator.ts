import {
  COFFIN_MATERIALS,
  EXTRA_OPTION_KEYS,
  PRICING_RULES,
  type CalculateFuneralInput,
  type ClientFieldError,
  type CoffinMaterial,
  type ExtraOptionKey,
  type FuneralClientPerson,
  type ValidationErrors,
} from '../../shared/funeralTypes.ts';
import type {
  RawCalculateFuneralPayload,
  RawClientPayload,
} from '../requests/CalculateFuneralRequest.ts';

export type ValidationResult =
  | {
      valid: true;
      data: CalculateFuneralInput;
      errors: ValidationErrors;
    }
  | {
      valid: false;
      errors: ValidationErrors;
    };

function parseBooleanFlag(value: unknown): boolean {
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    return normalized === 'true' || normalized === '1' || normalized === 'on';
  }
  if (typeof value === 'number') {
    return value === 1;
  }
  return false;
}

function isCoffinMaterial(value: unknown): value is CoffinMaterial {
  return (
    typeof value === 'string' &&
    (COFFIN_MATERIALS as readonly string[]).includes(value)
  );
}

function isExtraOptionKey(value: unknown): value is ExtraOptionKey {
  return (
    typeof value === 'string' &&
    (EXTRA_OPTION_KEYS as readonly string[]).includes(value)
  );
}

export class FuneralValidator {
  public validate(payload: RawCalculateFuneralPayload): ValidationResult {
    const errors: ValidationErrors = {};

    const rawQty =
      typeof payload.quantity === 'string' && payload.quantity.trim() !== ''
        ? Number(payload.quantity)
        : payload.quantity;

    let quantity = 1;
    if (
      typeof rawQty !== 'number' ||
      !Number.isFinite(rawQty) ||
      !Number.isInteger(rawQty)
    ) {
      errors.quantity = 'Кількість місць має бути цілим числом від 1 до 10.';
    } else if (
      rawQty < PRICING_RULES.MIN_QUANTITY ||
      rawQty > PRICING_RULES.MAX_QUANTITY
    ) {
      errors.quantity = `Кількість має бути від ${PRICING_RULES.MIN_QUANTITY} до ${PRICING_RULES.MAX_QUANTITY}.`;
    } else {
      quantity = rawQty;
    }

    if (!isCoffinMaterial(payload.coffinMaterial)) {
      errors.coffinMaterial = 'Оберіть доступний матеріал труни зі списку.';
    }

    const rawClientsList: RawClientPayload[] =
      payload.clients !== null
        ? payload.clients
        : [{ name: payload.clientName, age: payload.age }];

    const validatedClients: FuneralClientPerson[] = [];
    const clientErrors: Record<number, ClientFieldError> = {};

    const slotsToCheck = Math.max(1, quantity);
    for (let index = 0; index < slotsToCheck; index += 1) {
      const rawEntry = rawClientsList[index] ?? {
        name: undefined,
        age: undefined,
      };
      const slotError: ClientFieldError = {};

      let resolvedName =
        slotsToCheck === 1 ? 'Анонімний клієнт' : `Клієнт №${index + 1}`;
      if (rawEntry.name !== undefined && rawEntry.name !== null) {
        if (typeof rawEntry.name !== 'string') {
          slotError.name = 'Імʼя клієнта має бути текстовим рядком.';
        } else {
          const trimmed = rawEntry.name.trim();
          if (trimmed.length > 80) {
            slotError.name = 'Імʼя клієнта не може перевищувати 80 символів.';
          } else if (trimmed.length > 0) {
            resolvedName = trimmed;
          }
        }
      }

      const rawAge =
        typeof rawEntry.age === 'string' && rawEntry.age.trim() !== ''
          ? Number(rawEntry.age)
          : rawEntry.age;

      if (
        typeof rawAge !== 'number' ||
        !Number.isFinite(rawAge) ||
        !Number.isInteger(rawAge)
      ) {
        slotError.age = 'Вкажіть цілий вік (від 18 до 100 років).';
      } else if (
        rawAge < PRICING_RULES.MIN_AGE ||
        rawAge > PRICING_RULES.MAX_AGE
      ) {
        slotError.age = `Вік клієнта має бути від ${PRICING_RULES.MIN_AGE} до ${PRICING_RULES.MAX_AGE} років.`;
      }

      if (slotError.name || slotError.age) {
        clientErrors[index] = slotError;
      } else {
        validatedClients.push({
          name: resolvedName,
          age: rawAge as number,
        });
      }
    }

    if (Object.keys(clientErrors).length > 0) {
      errors.clients = clientErrors;
      if (clientErrors[0]?.age) {
        errors.age = clientErrors[0].age;
      }
      if (clientErrors[0]?.name) {
        errors.clientName = clientErrors[0].name;
      }
    }

    const extrasSet = new Set<ExtraOptionKey>();
    if (Array.isArray(payload.selectedExtras)) {
      for (const item of payload.selectedExtras) {
        if (isExtraOptionKey(item)) {
          extrasSet.add(item);
        }
      }
    }
    const hasOrchestra =
      parseBooleanFlag(payload.hasOrchestra) || extrasSet.has('orchestra');
    const winterDigging =
      parseBooleanFlag(payload.winterDigging) || extrasSet.has('winterDigging');
    if (hasOrchestra) extrasSet.add('orchestra');
    if (winterDigging) extrasSet.add('winterDigging');

    if (Object.keys(errors).length > 0) {
      return {
        valid: false,
        errors,
      };
    }

    return {
      valid: true,
      errors: {},
      data: {
        clients: validatedClients,
        coffinMaterial: payload.coffinMaterial as CoffinMaterial,
        hasOrchestra,
        winterDigging,
        selectedExtras: EXTRA_OPTION_KEYS.filter((key) => extrasSet.has(key)),
        quantity,
      },
    };
  }
}
