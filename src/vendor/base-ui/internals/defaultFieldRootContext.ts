// JLU: 1.9 exports `FieldRootContext` but not its default value. This rebuilds it from 1.9's
// `internals/field-root-context/FieldRootContext` with 1.9's own `NOOP` and constants, so a
// row checkbox can tell an enclosing Field.Root that it isn't its control. Re-check on every
// Base UI update.
import { EMPTY_OBJECT } from '@base-ui/utils/empty';
import { NOOP } from '@base-ui/react/internals/noop';
import {
  DEFAULT_FIELD_ROOT_STATE,
  DEFAULT_VALIDITY_STATE,
} from '@base-ui/react/internals/field-constants';
import type { FieldRootContextType } from '@base-ui/react/internals/field-root-context';

import type { HTMLProps } from '@base-ui/react/types';

export const DEFAULT_FIELD_ROOT_CONTEXT: FieldRootContextType = {
  invalid: undefined,
  name: undefined,
  validityData: {
    state: DEFAULT_VALIDITY_STATE,
    errors: [],
    error: '',
    value: '',
    initialValue: null,
  },
  setValidityData: NOOP,
  disabled: undefined,
  setTouched: NOOP,
  setDirty: NOOP,
  setFilled: NOOP,
  setFocused: NOOP,
  focusOwnerRef: { current: undefined },
  validationMode: 'onSubmit',
  shouldValidateOnChange: () => false,
  state: DEFAULT_FIELD_ROOT_STATE,
  registerFieldControl: NOOP,
  validation: {
    getValidationProps: (_disabled: boolean, props: HTMLProps = EMPTY_OBJECT) => props,
    inputRef: { current: null },
    registeredInputs: new Map(),
    registerInput: NOOP,
    getInputControl: () => null,
    commit: async () => {},
    change: NOOP,
  },
};
