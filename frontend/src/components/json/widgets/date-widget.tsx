'use client';
import type { WidgetProps } from '@rjsf/utils';
import { DatePicker } from '@sk-web-gui/react';

import { getCommonProps, getWidgetOptions } from './types';

const DEFAULT_CLASS = 'w-full';

export function DateWidget(props: WidgetProps) {
  const { id, value, disabled, readonly, required, invalid, describedBy, className, onChange, onBlur, onFocus } =
    getCommonProps(props, DEFAULT_CLASS);
  const placeholder = (props.uiSchema?.['ui:placeholder'] ?? '') || getWidgetOptions(props.options).placeholder;

  return (
    <DatePicker
      className={className}
      id={id}
      type="date"
      placeholder={placeholder}
      value={(value as string) ?? ''}
      disabled={disabled}
      readOnly={readonly}
      // An empty required field matches :invalid, which sk-web-gui draws red before anything is
      // submitted. The form validates itself (noHtml5Validate), so only aria-required is set.
      required={false}
      aria-required={required}
      aria-describedby={describedBy}
      aria-invalid={invalid}
      onBlur={onBlur}
      onFocus={onFocus}
      onChange={(e) => {
        onChange(e.target.value);
      }}
    />
  );
}
